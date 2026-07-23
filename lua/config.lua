--[[ nexdev_watermark — configuration
     Edit and restart the resource to apply. Everything visual (text, logo,
     colors, position, size) is managed in game with the /watermark editor.
]]

Config = {}

-- Language for every notification and editor label. Add a language by copying
-- locales/en.json to locales/<code>.json, translating the values (keep the
-- keys), and setting the code here. Missing keys fall back to English.
Config.Locale = 'en'

-- Chat command. Opens the editor in game; the console/RCON form supports
-- "show", "hide" and "reset" (e.g. "watermark hide").
Config.Command = 'watermark'

-- Extra command names that behave exactly like Config.Command.
Config.CommandAliases = { 'nexwm' }

-- ACE permission required to open the editor and change the watermark.
Config.ManageAce = 'nexdev_watermark.manage'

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
