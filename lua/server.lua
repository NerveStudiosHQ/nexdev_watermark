local RESOURCE = cache.resource
local DEFAULT_CONFIG = {
    enabled = true,
    mode = 'logo',
    text = 'Nex',
    subText = 'nexdev_watermark',
    showText = true,
    showLogo = false,
    logoUrl = 'https://r2.fivemanage.com/R7IAid9kRm2Lfcw4iVs2o/ZEX-dev-banner-1000x1000-removebg-preview.png',
    logoSize = 256,
    xPct = 13.33333333333333,
    yPct = 14.81481481481481,
    scale = 1.0,
    opacity = 0.92,
    accent = '#7c3aed',
    accent2 = '#22d3ee',
    rounded = 20,
    blink = false,
    txHideDuration = 12000,
}
local config = {}
local function clampNum(v, lo, hi, fallback)
    v = tonumber(v)
    if v == nil then return fallback end
    return lib.math.clamp(v, lo, hi)
end
local function cleanStr(v, maxLen)
    if type(v) ~= 'string' then v = tostring(v or '') end
    if #v > maxLen then v = v:sub(1, maxLen) end
    return v
end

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
        mode = (pick('mode') == 'logo') and 'logo' or 'badge',
        text = cleanStr(pick('text'), 24),
        subText = cleanStr(pick('subText'), 40),
        showText = toBool(pick('showText'), DEFAULT_CONFIG.showText),
        showLogo = toBool(pick('showLogo'), DEFAULT_CONFIG.showLogo),
        logoUrl = cleanUrl(pick('logoUrl')),
        logoSize = clampNum(pick('logoSize'), 16, 512, DEFAULT_CONFIG.logoSize),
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
    SaveResourceFile(RESOURCE, 'data/config.json', json.encode(config, { indent = true }), -1)
end
local function loadConfig()
    local raw = LoadResourceFile(RESOURCE, 'data/config.json')
    local parsed = nil
    if raw and raw ~= '' then
        local ok, decoded = pcall(json.decode, raw)
        if ok then parsed = decoded end
    end
    config = sanitize(DEFAULT_CONFIG, parsed)
end
local function isAllowed(src)
    if src == 0 then return true end
    local ace = GetConvar('nexdev_manage_ace', Config.ManageAce or 'nexdev_watermark.manage')
    return IsPlayerAceAllowed(src, ace)
end
local function grantManageAce()
    local principal = GetConvar('nexdev_manage_group', Config.ManageGroup or 'group.admin')
    if principal == '' or principal == 'none' then return end
    local ace = GetConvar('nexdev_manage_ace', Config.ManageAce or 'nexdev_watermark.manage')
    if not IsPrincipalAceAllowed(principal, ace) then
        lib.addAce(principal, ace, true)
        lib.print.info(('granted ace "%s" to %s'):format(ace, principal))
    end
end
local function broadcast()
    TriggerClientEvent('nexdev_watermark:syncConfig', -1, config)
end
local function notify(src, description, ntype)
    TriggerClientEvent('ox_lib:notify', src, {
        title = L('notify.title'),
        description = description,
        type = ntype or 'inform',
    })
end

lib.callback.register('nexdev_watermark:getConfig', function()
    return config
end)
lib.callback.register('nexdev_watermark:canManage', function(source)
    return isAllowed(source)
end)
lib.callback.register('nexdev_watermark:saveConfig', function(source, patch)
    if not isAllowed(source) then
        notify(source, L('notify.no_permission_edit'), 'error')
        return false
    end
    config = sanitize(config, patch)
    saveConfig()
    broadcast()
    return true
end)

local COMMAND = (type(Config.Command) == 'string' and Config.Command ~= '') and Config.Command or 'watermark'
lib.addCommand(COMMAND, {
    help = 'Manage the watermark (no argument opens the config panel)',
    params = {
        { name = 'action', type = 'string', help = 'show | hide | reset', optional = true },
    },
}, function(source, args)
    if not isAllowed(source) then
        notify(source, L('notify.no_permission_manage'), 'error')
        return
    end
    local action = args.action and args.action:lower() or nil

    if action == nil then
        if source == 0 then
            lib.print.info(('usage: %s show|hide|reset (in game, /%s opens the panel)'):format(COMMAND, COMMAND))
        else
            TriggerClientEvent('nexdev_watermark:openPanel', source, config)
        end
        return
    end
    if action == 'show' then
        config.enabled = true
    elseif action == 'hide' then
        config.enabled = false
    elseif action == 'reset' then
        config = sanitize(DEFAULT_CONFIG, nil)
    else
        if source == 0 then
            lib.print.warn(('usage: %s show|hide|reset'):format(COMMAND))
        else
            notify(source, L('notify.usage', COMMAND), 'error')
        end
        return
    end
    saveConfig()
    broadcast()
    if source == 0 then
        lib.print.info(('config updated: %s'):format(action))
    else
        notify(source, L(
            action == 'show' and 'notify.enabled' or action == 'hide' and 'notify.hidden' or 'notify.reset'
        ), 'success')
    end
end)

AddEventHandler('txAdmin:events:announcement', function(eventData)
    local message = type(eventData) == 'table' and eventData.message or eventData
    TriggerClientEvent('nexdev_watermark:txAnnouncement', -1, message)
end)
AddEventHandler('txAdmin:events:playerDirectMessage', function(eventData)
    if type(eventData) ~= 'table' then return end
    local target = tonumber(eventData.target)
    if not target then return end
    TriggerClientEvent('nexdev_watermark:txDirectMessage', target)
end)
AddEventHandler('onResourceStart', function(res)
    if res ~= RESOURCE then return end
    loadConfig()
    grantManageAce()
end)

loadConfig()
grantManageAce()
