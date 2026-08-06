local config = {}
local pauseActive = false
local inventoryOpen = false
local eventHiddenUntil = 0
local manualOverride = nil
local lastVisible = nil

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
    return base and not pauseActive and not inventoryOpen and not isEventHidden()
end
local function pushVisible(force)
    local v = computeVisible()
    if force or v ~= lastVisible then
        lastVisible = v
        SendNUIMessage({ action = 'nexdev_watermark:visible', visible = v })
    end
end

local function applyConfig(cfg)
    config = cfg or {}
    SendNUIMessage({ action = 'nexdev_watermark:config', config = config })
    pushVisible(true)
end

RegisterNetEvent('nexdev_watermark:syncConfig', function(cfg)
    applyConfig(cfg)
end)

CreateThread(function()
    lib.waitFor(function()
        return NetworkIsSessionStarted() or nil
    end, 'network session never started', false)
    Wait(500)
    if Config.HideInInventory then
        inventoryOpen = LocalPlayer.state.invOpen and true or false
    end
    applyConfig(lib.callback.await('nexdev_watermark:getConfig', false))
end)
CreateThread(function()
    while true do
        Wait(200)
        pauseActive = Config.HideInPauseMenu and IsPauseMenuActive() or false
        pushVisible(false)
    end
end)

local function hideForAnnouncement(message)
    local msg = type(message) == 'string' and message or ''
    local cfg = Config.AnnouncementHide or {}
    local durationMs = lib.math.clamp(
        (cfg.baseMs or 2500) + (#msg * (cfg.perCharMs or 90)),
        cfg.minMs or 5000,
        cfg.maxMs or 20000
    )
    eventHiddenUntil = GetGameTimer() + durationMs
    pushVisible(false)
end
RegisterNetEvent('nexdev_watermark:txAnnouncement', function(message)
    hideForAnnouncement(message)
end)
RegisterNetEvent('txcl:showAnnouncement', function(message)
    hideForAnnouncement(message)
end)
RegisterNetEvent('txAdmin:receiveAnnounce', function(message)
    hideForAnnouncement(message)
end)
local function hideForDirectMessage()
    local dur = tonumber(config.txHideDuration) or 12000
    eventHiddenUntil = GetGameTimer() + dur
    pushVisible(false)
end
RegisterNetEvent('nexdev_watermark:txDirectMessage', hideForDirectMessage)
RegisterNetEvent('txcl:showDirectMessage', hideForDirectMessage)
RegisterNetEvent('txAdmin:receiveDirectMessage', hideForDirectMessage)

AddStateBagChangeHandler('invOpen', nil, function(bagName, _key, value)
    if not Config.HideInInventory then return end
    if GetResourceState('ox_inventory') ~= 'started' then return end
    if bagName ~= ('player:%s'):format(cache.serverId) then return end
    inventoryOpen = value and true or false
    pushVisible(false)
end)

RegisterNetEvent('nexdev_watermark:openPanel', function(cfg)
    SetNuiFocus(true, true)
    SendNUIMessage({
        action = 'nexdev_watermark:openPanel',
        config = cfg or config,
        locale = L('ui'),
    })
end)
RegisterNUICallback('nexdev_watermark:closePanel', function(_, cb)
    SetNuiFocus(false, false)
    cb('ok')
end)
RegisterNUICallback('nexdev_watermark:saveConfig', function(data, cb)
    SetNuiFocus(false, false)
    cb('ok')
    CreateThread(function()
        local ok = lib.callback.await('nexdev_watermark:saveConfig', false, data.config or {})
        if ok then
            lib.notify({
                title = L('notify.title'),
                description = L('notify.saved'),
                type = 'success',
            })
        end
    end)
end)
RegisterNUICallback('nexdev_watermark:uploadLogo', function(data, cb)
    cb('ok')
    CreateThread(function()
        local result = lib.callback.await('nexdev_watermark:uploadLogo', false, {
            name = data.name,
            mime = data.mime,
            base64 = data.base64,
        })
        SendNUIMessage({
            action = 'nexdev_watermark:uploadResult',
            ok = result and result.ok or false,
            url = result and result.url or nil,
            message = result and result.message or nil,
        })
    end)
end)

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

RegisterNetEvent('nexdev_watermark:setVisible', function(state)
    manualOverride = state and true or false
    pushVisible(false)
end)
RegisterNetEvent('DisplayWM', function(state)
    manualOverride = state and true or false
    pushVisible(false)
end)
