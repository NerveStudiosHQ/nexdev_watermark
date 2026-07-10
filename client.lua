--[[ nex_watermark — client
     - Renders the React/Tailwind NUI watermark
     - Keeps config in sync with the server (server-wide)
     - Opens the admin config panel (ACE gated server-side) via /nexwm
     - Supports admin drag-to-move
     - Hides during the pause menu and txAdmin announcements / direct messages
]]

local config = {}
local pauseActive = false
local eventHiddenUntil = 0
local manualOverride = nil -- nil = follow config.enabled; true/false = export override
local lastVisible = nil

-- ---------------------------------------------------------------------------
-- Visibility
-- ---------------------------------------------------------------------------

local function isEventHidden()
    return GetGameTimer() < eventHiddenUntil
end

local function computeVisible()
    local base
    if manualOverride ~= nil then
        base = manualOverride
    else
        base = config.enabled ~= false
    end
    return base and not pauseActive and not isEventHidden()
end

local function pushVisible(force)
    local v = computeVisible()
    if force or v ~= lastVisible then
        lastVisible = v
        SendNUIMessage({ action = 'nex:visible', visible = v })
    end
end

local function applyConfig(cfg)
    config = cfg or {}
    SendNUIMessage({ action = 'nex:config', config = config })
    pushVisible(true)
end

-- ---------------------------------------------------------------------------
-- Server sync
-- ---------------------------------------------------------------------------

RegisterNetEvent('nex_watermark:syncConfig', function(cfg)
    applyConfig(cfg)
end)

CreateThread(function()
    while not NetworkIsSessionStarted() do Wait(200) end
    Wait(500) -- let the NUI finish loading
    TriggerServerEvent('nex_watermark:requestConfig')
end)

-- Recompute visibility every tick for pause menu + event-timer expiry.
CreateThread(function()
    while true do
        Wait(200)
        local p = IsPauseMenuActive()
        if p ~= pauseActive then pauseActive = p end
        pushVisible(false)
    end
end)

-- ---------------------------------------------------------------------------
-- txAdmin: hide on announcements & direct messages
-- ---------------------------------------------------------------------------

local function hideForTx()
    local dur = tonumber(config.txHideDuration) or 12000
    eventHiddenUntil = GetGameTimer() + dur
    pushVisible(false)
end

RegisterNetEvent('txAdmin:events:announcement', hideForTx)
RegisterNetEvent('txAdmin:events:playerDirectMessage', hideForTx)

-- ---------------------------------------------------------------------------
-- Admin panel
-- ---------------------------------------------------------------------------

RegisterCommand('nexwm', function()
    TriggerServerEvent('nex_watermark:requestPanel')
end, false)

RegisterNetEvent('nex_watermark:openPanel', function(cfg)
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'nex:openPanel', config = cfg or config })
end)

RegisterNetEvent('nex_watermark:notify', function(msg)
    BeginTextCommandThefeedPost('STRING')
    AddTextComponentSubstringPlayerName('~p~[nex_watermark]~s~ ' .. tostring(msg))
    EndTextCommandThefeedPostTicker(false, true)
end)

RegisterNetEvent('nex_watermark:uploadResult', function(ok, url, message)
    SendNUIMessage({ action = 'nex:uploadResult', ok = ok, url = url, message = message })
end)

-- ---------------------------------------------------------------------------
-- NUI callbacks
-- ---------------------------------------------------------------------------

RegisterNUICallback('nex:closePanel', function(_, cb)
    SetNuiFocus(false, false)
    cb('ok')
end)

RegisterNUICallback('nex:saveConfig', function(data, cb)
    SetNuiFocus(false, false)
    TriggerServerEvent('nex_watermark:updateConfig', data.config or {})
    cb('ok')
end)

RegisterNUICallback('nex:uploadLogo', function(data, cb)
    TriggerServerEvent('nex_watermark:uploadLogo', {
        name = data.name,
        mime = data.mime,
        base64 = data.base64,
    })
    cb('ok')
end)

-- ---------------------------------------------------------------------------
-- Exports (for HUDs / other resources)
--   exports['nex_watermark']:SetWatermarkVisible(true/false)
--   exports['nex_watermark']:ToggleWatermark()
--   exports['nex_watermark']:IsWatermarkVisible()
--   exports['nex_watermark']:GetConfig()
-- ---------------------------------------------------------------------------

exports('SetWatermarkVisible', function(state)
    manualOverride = state and true or false
    pushVisible(false)
end)

exports('ToggleWatermark', function()
    manualOverride = not computeVisible()
    pushVisible(false)
end)

exports('IsWatermarkVisible', function()
    return computeVisible()
end)

exports('GetConfig', function()
    return config
end)

-- Net event mirror of SetWatermarkVisible for server-triggered toggles.
RegisterNetEvent('nex_watermark:setVisible', function(state)
    manualOverride = state and true or false
    pushVisible(false)
end)
