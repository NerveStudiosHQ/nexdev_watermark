# nexdev_watermark

On-screen server watermark with an in-game admin editor, drag-to-move
positioning and server-wide sync.

> The resource folder **must be named `nexdev_watermark`**.

Requires [ox_lib](https://github.com/overextended/ox_lib).

## Install

1. Put this folder in your `resources/` as `nexdev_watermark`.
2. Add to your `server.cfg` (after `ensure ox_lib`):
   ```cfg
   ensure nexdev_watermark

   # Optional: FiveManage logo upload (https://fivemanage.com)
   set nexdev_fivemanage_key "YOUR_FIVEMANAGE_API_TOKEN"
   # set nexdev_fivemanage_url "https://api.fivemanage.com/api/image"   # (default)
   # set nexdev_manage_ace "nexdev_watermark.manage"                        # (default)
   # set nexdev_manage_group "group.admin"                               # (default)
   ```
3. That's it — the resource works out of the box.

Members of `group.admin` can manage the watermark by default — the resource
grants the `nexdev_watermark.manage` permission to `group.admin` on start. To
manage the permission yourself instead, set `nexdev_manage_group "none"` and add
`add_ace group.admin nexdev_watermark.manage allow` (or your own group) to your
permissions config.

## Configuration

Basic options live in `lua/config.lua` (restart the resource to apply):

- `Config.Command` — the chat command (default `watermark`).
- `Config.CommandAliases` — extra names for the same command (default `{ 'nexwm' }`).
- `Config.ManageAce` — the permission required to edit the watermark.
- `Config.ManageGroup` — group auto-granted the permission (`'none'` to disable).
- `Config.HideInPauseMenu` / `Config.HideInInventory` — auto-hide toggles.
- `Config.AnnouncementHide` — how long the watermark hides for txAdmin
  announcements (scales with message length).

Everything visual (text, logo, colors, position, size) is managed in game
with the editor and saved to `data/config.json` automatically.

## Localization

Every notification and editor label lives in `locales/<code>.json`
(`en` and `es` ship out of the box). To add a language, copy
`locales/en.json` to `locales/<code>.json`, translate the values (keep the
keys), and set `Config.Locale = '<code>'` in `lua/config.lua`. Missing keys
fall back to English.

## Usage

- **`/watermark`** (or your `Config.Command`; `/nexwm` still works as an alias) — opens the admin editor
  (requires the permission above).
  - Two display modes: **Logo with text** (badge card) or **Logo only**
    (just the image at a fixed pixel height, width keeps the aspect ratio).
  - Edit text, logo, colors, scale, opacity, rounding, blink.
  - **Drag mode** — reposition the watermark by dragging it on screen.
  - **Save changes** — persists the config and pushes it to every player.
- **`watermark show|hide|reset`** — quick toggles from the server console / RCON,
  or in game for players with the permission.

Changes are **server-authoritative**: the server validates the permission,
sanitizes every field, saves the config and broadcasts to all clients.

## Auto-hide

The watermark hides (with a fade) while:
- the pause menu is open,
- the ox_inventory inventory is open,
- a txAdmin announcement is on screen — the hide duration scales with the
  message length (5–20s), and
- a txAdmin direct message arrives (duration configurable in the editor).

## Exports

```lua
exports['nexdev_watermark']:SetWatermarkVisible(true)  -- force show/hide
exports['nexdev_watermark']:ToggleWatermark()
exports['nexdev_watermark']:IsWatermarkVisible()       -- boolean
exports['nexdev_watermark']:GetConfig()                -- current config table
-- Net event: TriggerClientEvent('nexdev_watermark:setVisible', src, true)
```
