--[[ nexdev_watermark — client
     - Renders the on-screen watermark
     - Keeps config in sync with the server (server-wide)
     - Admin panel (ACE gated server-side) opens via /watermark
     - Supports admin drag-to-move
     - Hides during the pause menu and txAdmin announcements / direct messages
     - Built on ox_lib: lib.callback for all client<->server requests,
       lib.notify for feedback
]]

local config = {}
local pauseActive = false
local inventoryOpen = false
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

-- ---------------------------------------------------------------------------
-- Server sync
-- ---------------------------------------------------------------------------

RegisterNetEvent('nexdev_watermark:syncConfig', function(cfg)
    applyConfig(cfg)
end)

CreateThread(function()
    -- waitFor resolves on non-nil, so coerce false -> nil
    lib.waitFor(function()
        return NetworkIsSessionStarted() or nil
    end, 'network session never started', false)
    Wait(500) -- let the NUI finish loading
    -- catch an inventory that was already open when the resource (re)started
    if Config.HideInInventory then
        inventoryOpen = LocalPlayer.state.invOpen and true or false
    end
    applyConfig(lib.callback.await('nexdev_watermark:getConfig', false))
end)

-- Recompute visibility every tick for pause menu + event-timer expiry.
CreateThread(function()
    while true do
        Wait(200)
        pauseActive = Config.HideInPauseMenu and IsPauseMenuActive() or false
        pushVisible(false)
    end
end)

-- ---------------------------------------------------------------------------
-- txAdmin: hide on announcements & direct messages
-- The 200ms visibility loop below re-shows the watermark once the timer runs
-- out, so no per-event timeout bookkeeping is needed.
-- ---------------------------------------------------------------------------

-- Announcements stay on screen longer the more text they carry, so the hide
-- duration scales with message length (timing configurable in config.lua).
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

-- Relayed by our server script (txAdmin:events:* never reach clients directly).
RegisterNetEvent('nexdev_watermark:txAnnouncement', function(message)
    hideForAnnouncement(message)
end)

-- Fired directly on the client by txAdmin when the announcement toast shows
-- (newer and older txAdmin versions respectively).
RegisterNetEvent('txcl:showAnnouncement', function(message)
    hideForAnnouncement(message)
end)
RegisterNetEvent('txAdmin:receiveAnnounce', function(message)
    hideForAnnouncement(message)
end)

-- Direct messages keep the configurable duration from the panel slider.
local function hideForDirectMessage()
    local dur = tonumber(config.txHideDuration) or 12000
    eventHiddenUntil = GetGameTimer() + dur
    pushVisible(false)
end

RegisterNetEvent('nexdev_watermark:txDirectMessage', hideForDirectMessage)
RegisterNetEvent('txcl:showDirectMessage', hideForDirectMessage)
RegisterNetEvent('txAdmin:receiveDirectMessage', hideForDirectMessage)

-- ---------------------------------------------------------------------------
-- ox_inventory: hide while the player's inventory is open
-- ---------------------------------------------------------------------------

AddStateBagChangeHandler('invOpen', nil, function(bagName, _key, value)
    if not Config.HideInInventory then return end
    if GetResourceState('ox_inventory') ~= 'started' then return end
    if bagName ~= ('player:%s'):format(cache.serverId) then return end
    inventoryOpen = value and true or false
    pushVisible(false)
end)

-- ---------------------------------------------------------------------------
-- Admin panel (opened by the server-side /watermark command after the ACE check)
-- ---------------------------------------------------------------------------

RegisterNetEvent('nexdev_watermark:openPanel', function(cfg)
    SetNuiFocus(true, true)
    SendNUIMessage({
        action = 'nexdev_watermark:openPanel',
        config = cfg or config,
        locale = L('ui'), -- every editor label, localized (locales/<Config.Locale>.json)
    })
end)

-- ---------------------------------------------------------------------------
-- NUI callbacks
-- ---------------------------------------------------------------------------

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
            message = result and result.message or nil, -- UI falls back to its localized default
        })
    end)
end)

-- ---------------------------------------------------------------------------
-- Exports (for HUDs / other resources)
--   exports['nexdev_watermark']:SetWatermarkVisible(true/false)
--   exports['nexdev_watermark']:ToggleWatermark()
--   exports['nexdev_watermark']:IsWatermarkVisible()
--   exports['nexdev_watermark']:GetConfig()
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
RegisterNetEvent('nexdev_watermark:setVisible', function(state)
    manualOverride = state and true or false
    pushVisible(false)
end)

-- Compatibility alias kept from the previous watermark resource.
RegisterNetEvent('DisplayWM', function(state)
    manualOverride = state and true or false
    pushVisible(false)
end)
