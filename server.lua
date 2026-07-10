--[[ nex_watermark — server
     - Holds the authoritative watermark config (persisted to config.json)
     - Syncs config to every client (server-wide)
     - Gates edits behind the ACE permission `nex_watermark.manage`
     - Proxies logo uploads to FiveManage so the API key stays server-side

     Convars:
       set nex_manage_ace       "nex_watermark.manage"            -- ACE perm required to edit
       set nex_fivemanage_key   ""                                -- FiveManage API token
       set nex_fivemanage_url   "https://api.fivemanage.com/api/image"
]]

local RESOURCE = GetCurrentResourceName()

-- Keep in sync with web/src/config.js DEFAULT_CONFIG.
local DEFAULT_CONFIG = {
    enabled = true,
    text = 'NEX',
    subText = 'nex_watermark',
    showText = true,
    showLogo = false,
    logoUrl = '',
    showClock = true,
    showFps = true,
    xPct = 91,
    yPct = 12,
    scale = 1.0,
    opacity = 0.92,
    accent = '#7c3aed',
    accent2 = '#22d3ee',
    rounded = 20,
    blink = false,
    txHideDuration = 12000,
}

local config = {}

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

local function clampNum(v, lo, hi, fallback)
    v = tonumber(v)
    if v == nil then return fallback end
    if v < lo then return lo end
    if v > hi then return hi end
    return v
end

local function cleanStr(v, maxLen)
    if type(v) ~= 'string' then v = tostring(v or '') end
    if #v > maxLen then v = v:sub(1, maxLen) end
    return v
end

-- Only allow http(s) urls (or empty) for logo images.
local function cleanUrl(v)
    v = cleanStr(v, 512)
    if v == '' then return '' end
    if v:match('^https?://') then return v end
    return ''
end

local function toBool(v, fallback)
    if type(v) == 'boolean' then return v end
    if v == 'true' or v == 1 then return true end
    if v == 'false' or v == 0 then return false end
    return fallback
end

local function sanitize(base, patch)
    patch = patch or {}
    local function pick(key) if patch[key] ~= nil then return patch[key] else return base[key] end end
    return {
        enabled = toBool(pick('enabled'), DEFAULT_CONFIG.enabled),
        text = cleanStr(pick('text'), 24),
        subText = cleanStr(pick('subText'), 40),
        showText = toBool(pick('showText'), DEFAULT_CONFIG.showText),
        showLogo = toBool(pick('showLogo'), DEFAULT_CONFIG.showLogo),
        logoUrl = cleanUrl(pick('logoUrl')),
        showClock = toBool(pick('showClock'), DEFAULT_CONFIG.showClock),
        showFps = toBool(pick('showFps'), DEFAULT_CONFIG.showFps),
        xPct = clampNum(pick('xPct'), 1, 99, DEFAULT_CONFIG.xPct),
        yPct = clampNum(pick('yPct'), 1, 99, DEFAULT_CONFIG.yPct),
        scale = clampNum(pick('scale'), 0.4, 2.5, DEFAULT_CONFIG.scale),
        opacity = clampNum(pick('opacity'), 0.1, 1.0, DEFAULT_CONFIG.opacity),
        accent = cleanStr(pick('accent'), 9),
        accent2 = cleanStr(pick('accent2'), 9),
        rounded = clampNum(pick('rounded'), 0, 48, DEFAULT_CONFIG.rounded),
        blink = toBool(pick('blink'), DEFAULT_CONFIG.blink),
        txHideDuration = clampNum(pick('txHideDuration'), 1000, 60000, DEFAULT_CONFIG.txHideDuration),
    }
end

local function saveConfig()
    SaveResourceFile(RESOURCE, 'config.json', json.encode(config, { indent = true }), -1)
end

local function loadConfig()
    local raw = LoadResourceFile(RESOURCE, 'config.json')
    local parsed = nil
    if raw and raw ~= '' then
        local ok, decoded = pcall(json.decode, raw)
        if ok then parsed = decoded end
    end
    config = sanitize(DEFAULT_CONFIG, parsed)
end

local function isAllowed(src)
    if src == 0 then return true end -- server console
    local ace = GetConvar('nex_manage_ace', 'nex_watermark.manage')
    return IsPlayerAceAllowed(src, ace)
end

local function broadcast()
    TriggerClientEvent('nex_watermark:syncConfig', -1, config)
end

-- ---------------------------------------------------------------------------
-- FiveManage logo upload (multipart/form-data)
-- ---------------------------------------------------------------------------

local b64chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
local function b64decode(data)
    data = tostring(data or ''):gsub('[^' .. b64chars .. '=]', '')
    return (data:gsub('.', function(x)
        if x == '=' then return '' end
        local r, f = '', (b64chars:find(x, 1, true) - 1)
        for i = 6, 1, -1 do r = r .. (f % 2 ^ i - f % 2 ^ (i - 1) > 0 and '1' or '0') end
        return r
    end):gsub('%d%d%d?%d?%d?%d?%d?%d?', function(x)
        if #x ~= 8 then return '' end
        local c = 0
        for i = 1, 8 do c = c + (x:sub(i, i) == '1' and 2 ^ (8 - i) or 0) end
        return string.char(c)
    end))
end

local function uploadToFiveManage(src, payload)
    local key = GetConvar('nex_fivemanage_key', '')
    if key == '' then
        TriggerClientEvent('nex_watermark:uploadResult', src, false, nil,
            'FiveManage key missing (set nex_fivemanage_key)')
        return
    end

    local binary = b64decode(payload and payload.base64)
    if #binary == 0 then
        TriggerClientEvent('nex_watermark:uploadResult', src, false, nil, 'Empty image data')
        return
    end
    if #binary > 8 * 1024 * 1024 then
        TriggerClientEvent('nex_watermark:uploadResult', src, false, nil, 'Image too large (max 8MB)')
        return
    end

    local url = GetConvar('nex_fivemanage_url', 'https://api.fivemanage.com/api/image')
    local filename = cleanStr(payload.name or 'logo.png', 64):gsub('[^%w%._%-]', '_')
    local mime = cleanStr(payload.mime or 'image/png', 40)
    local boundary = ('nexwm%d%d'):format(GetGameTimer(), math.random(100000, 999999))

    local body = table.concat({
        '--' .. boundary,
        ('Content-Disposition: form-data; name="image"; filename="%s"'):format(filename),
        'Content-Type: ' .. mime,
        '',
        binary,
        '--' .. boundary .. '--',
        '',
    }, '\r\n')

    PerformHttpRequest(url, function(status, respBody)
        if status == 200 or status == 201 then
            local ok, resp = pcall(json.decode, respBody or '')
            local link = ok and resp and (resp.url or resp.link or (resp.data and resp.data.url)) or nil
            if link then
                TriggerClientEvent('nex_watermark:uploadResult', src, true, link, 'ok')
            else
                TriggerClientEvent('nex_watermark:uploadResult', src, false, nil, 'Unexpected FiveManage response')
            end
        else
            TriggerClientEvent('nex_watermark:uploadResult', src, false, nil,
                ('FiveManage error (%s)'):format(tostring(status)))
        end
    end, 'POST', body, {
        ['Authorization'] = key,
        ['Content-Type'] = 'multipart/form-data; boundary=' .. boundary,
    })
end

-- ---------------------------------------------------------------------------
-- Net events
-- ---------------------------------------------------------------------------

RegisterNetEvent('nex_watermark:requestConfig', function()
    TriggerClientEvent('nex_watermark:syncConfig', source, config)
end)

RegisterNetEvent('nex_watermark:requestPanel', function()
    local src = source
    if not isAllowed(src) then
        TriggerClientEvent('nex_watermark:notify', src, 'You do not have permission to manage the watermark.')
        return
    end
    TriggerClientEvent('nex_watermark:openPanel', src, config)
end)

RegisterNetEvent('nex_watermark:updateConfig', function(patch)
    local src = source
    if not isAllowed(src) then
        TriggerClientEvent('nex_watermark:notify', src, 'You do not have permission to edit the watermark.')
        return
    end
    config = sanitize(config, patch)
    saveConfig()
    broadcast()
end)

RegisterNetEvent('nex_watermark:uploadLogo', function(payload)
    local src = source
    if not isAllowed(src) then return end
    uploadToFiveManage(src, payload)
end)

-- ---------------------------------------------------------------------------
-- Console command for admins without ACE menu access
--   nexwm show|hide|reset
-- ---------------------------------------------------------------------------

RegisterCommand('nexwm', function(source, args)
    if not isAllowed(source) then return end
    local sub = (args[1] or ''):lower()
    if sub == 'show' then
        config.enabled = true
    elseif sub == 'hide' then
        config.enabled = false
    elseif sub == 'reset' then
        config = sanitize(DEFAULT_CONFIG, nil)
    else
        print('[nex_watermark] usage: nexwm show|hide|reset')
        return
    end
    saveConfig()
    broadcast()
    print('[nex_watermark] config updated: ' .. sub)
end, true) -- restricted: requires ace `command.nexwm` for players; console always allowed

AddEventHandler('onResourceStart', function(res)
    if res ~= RESOURCE then return end
    loadConfig()
end)

loadConfig()
