# nex_watermark

> The resource folder **must be named `nex_watermark`** (exports and NUI
> callbacks are namespaced to that name).

## Install

1. Put this folder in your `resources/` as `nex_watermark`.
2. Add to your `server.cfg`:
   ```cfg
   ensure nex_watermark

   # Who can edit the watermark (drag / config panel):
   add_ace group.admin nex_watermark.manage allow

   # Optional: FiveManage logo upload (https://fivemanage.com)
   set nex_fivemanage_key "YOUR_FIVEMANAGE_API_TOKEN"
   # set nex_fivemanage_url "https://api.fivemanage.com/api/image"   # (default)
   # set nex_manage_ace "nex_watermark.manage"                        # (default)
   ```
3. The prebuilt NUI is committed in `web/build`, so it works out of the box.

## Usage

- **`/nexwm`** — opens the admin config panel (requires the ACE perm above).
  - Edit text, logo, colors, scale, opacity, rounding, clock/FPS, blink.
  - **Drag mode** — reposition the watermark by dragging it on screen.
  - **Save & sync** — persists to `config.json` and pushes to every player.
- **`nexwm show|hide|reset`** — server console / RCON command.

Changes are **server-authoritative**: the server validates the ACE permission,
sanitizes every field, saves to `config.json`, and broadcasts to all clients.

## Auto-hide

The watermark hides while:
- the pause menu is open, and
- a `txAdmin:events:announcement` or `txAdmin:events:playerDirectMessage`
  fires (for `txHideDuration`, default 12s — configurable in the panel).

## Exports

```lua
exports['nex_watermark']:SetWatermarkVisible(true)  -- force show/hide
exports['nex_watermark']:ToggleWatermark()
exports['nex_watermark']:IsWatermarkVisible()       -- boolean
exports['nex_watermark']:GetConfig()                -- current config table
-- Net event: TriggerClientEvent('nex_watermark:setVisible', src, true)
```

## Developing the UI

```bash
cd web
npm install
npm run build      # outputs to web/build (referenced by fxmanifest)
npm run dev        # browser dev server with a preview watermark
```

Tech: React 19, Vite 6, Tailwind CSS v4. After editing anything in `web/src`,
run `npm run build` and restart the resource.
