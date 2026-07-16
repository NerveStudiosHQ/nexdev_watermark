--[[ nex_watermark — configuration
     Edit and restart the resource to apply. Everything visual (text, logo,
     colors, position, size) is managed in game with the /nexwm editor.
]]

Config = {}

-- Chat command. Opens the editor in game; the console/RCON form supports
-- "show", "hide" and "reset" (e.g. "nexwm hide").
Config.Command = 'nexwm'

-- ACE permission required to open the editor and change the watermark.
Config.ManageAce = 'nex_watermark.manage'

-- Group that automatically receives the permission when the resource starts.
-- Set to 'none' to manage the ACE yourself in your permissions config.
Config.ManageGroup = 'group.admin'

-- Hide the watermark while the pause menu is open.
Config.HideInPauseMenu = true

-- Hide the watermark while the ox_inventory inventory is open.
Config.HideInInventory = true

-- txAdmin announcements: how long the watermark hides when one shows.
-- Duration = baseMs + (message length * perCharMs), clamped to min/max.
Config.AnnouncementHide = {
    baseMs = 2500,
    perCharMs = 90,
    minMs = 5000,
    maxMs = 20000,
}
