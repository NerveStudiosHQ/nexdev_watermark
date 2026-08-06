Config = {}

-- Language used for notifications and the editor UI.
-- To add one: copy locales/en.json to locales/<code>.json, translate the values
-- (leave the keys alone) and put the code here. Missing keys fall back to en.
Config.Locale = 'en'

-- Chat command that opens the editor.
-- From console/RCON you can also run: watermark show | hide | reset
Config.Command = 'watermark'

-- ACE permission needed to open the editor and save changes.
Config.ManageAce = 'nexdev_watermark.manage'

-- Group that gets the ACE granted automatically on resource start.
-- Set this to 'none' if you'd rather handle it in your own permissions file.
Config.ManageGroup = 'group.admin'

-- Hide the watermark while the pause menu is open.
Config.HideInPauseMenu = true

-- Hide the watermark while ox_inventory is open.
Config.HideInInventory = true

-- How long the watermark hides for when txAdmin posts an announcement.
-- Works out as baseMs + (message length * perCharMs), kept between minMs and maxMs.
Config.AnnouncementHide = {
    baseMs = 2500,
    perCharMs = 90,
    minMs = 5000,
    maxMs = 20000,
}
