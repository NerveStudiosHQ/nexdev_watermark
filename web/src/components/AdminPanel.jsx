import { useRef } from 'react'
import { Row, Toggle, TextField, Slider, ColorField } from './controls.jsx'

// Reads a File as a base64 payload we can hand to the Lua server for the
// FiveManage upload (keeps the API key server-side).
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      resolve({
        name: file.name,
        mime: file.type || 'image/png',
        // strip the "data:<mime>;base64," prefix
        base64: result.slice(result.indexOf(',') + 1),
      })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function AdminPanel({
  config,
  set,
  onSave,
  onReset,
  onClose,
  onEnterDrag,
  onUploadLogo,
  upload,
}) {
  const fileRef = useRef(null)

  const pickFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const payload = await readFile(file)
    onUploadLogo(payload)
    e.target.value = ''
  }

  return (
    <div className="pointer-events-auto flex h-full w-full items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div
        className="nex-scroll flex max-h-[86vh] w-[440px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d16]/95 shadow-2xl"
        style={{ boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{
            background:
              'linear-gradient(135deg, rgba(124,58,237,0.25), rgba(34,211,238,0.18))',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-black text-white"
              style={{ background: `linear-gradient(135deg, ${config.accent}, ${config.accent2})` }}
            >
              NX
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold text-white">nex_watermark</span>
              <span className="text-[11px] text-slate-300/80">
                Admin config · syncs server-wide
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="nex-scroll divide-y divide-white/5 overflow-y-auto px-5 py-1">
          <div className="py-1">
            <Row label="Enabled" hint="Show the watermark for everyone">
              <Toggle checked={config.enabled} onChange={(v) => set({ enabled: v })} />
            </Row>
          </div>

          {/* Content */}
          <div className="py-1">
            <Row label="Show text">
              <Toggle checked={config.showText} onChange={(v) => set({ showText: v })} />
            </Row>
            <Row label="Title">
              <TextField value={config.text} onChange={(v) => set({ text: v })} placeholder="NEX" />
            </Row>
            <Row label="Subtitle">
              <TextField
                value={config.subText}
                onChange={(v) => set({ subText: v })}
                placeholder="nex_watermark"
              />
            </Row>
          </div>

          {/* Logo */}
          <div className="py-1">
            <Row label="Show logo" hint="Use an image instead of the monogram">
              <Toggle checked={config.showLogo} onChange={(v) => set({ showLogo: v })} />
            </Row>
            <Row label="Logo URL">
              <TextField
                value={config.logoUrl}
                onChange={(v) => set({ logoUrl: v })}
                placeholder="https://…"
              />
            </Row>
            <Row label="Upload logo" hint="Hosted via FiveManage">
              <input ref={fileRef} type="file" accept="image/*" onChange={pickFile} className="hidden" />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={upload.busy}
                className="rounded-lg border border-white/10 bg-violet-500/20 px-3 py-1.5 text-[12px] font-semibold text-violet-100 transition hover:bg-violet-500/30 disabled:opacity-50"
              >
                {upload.busy ? 'Uploading…' : 'Choose file'}
              </button>
            </Row>
            {upload.message ? (
              <div
                className={[
                  'pb-2 text-right text-[11px]',
                  upload.ok ? 'text-emerald-300' : 'text-rose-300',
                ].join(' ')}
              >
                {upload.message}
              </div>
            ) : null}
          </div>

          {/* Readouts */}
          <div className="py-1">
            <Row label="Show clock">
              <Toggle checked={config.showClock} onChange={(v) => set({ showClock: v })} />
            </Row>
            <Row label="Show FPS">
              <Toggle checked={config.showFps} onChange={(v) => set({ showFps: v })} />
            </Row>
            <Row label="Blink">
              <Toggle checked={config.blink} onChange={(v) => set({ blink: v })} />
            </Row>
            <Row label="Hide on tx" hint="Announcements & direct messages">
              <Slider
                value={config.txHideDuration}
                min={1000}
                max={30000}
                step={500}
                onChange={(v) => set({ txHideDuration: v })}
                format={(v) => `${(v / 1000).toFixed(1)}s`}
              />
            </Row>
          </div>

          {/* Style */}
          <div className="py-1">
            <Row label="Scale">
              <Slider
                value={config.scale}
                min={0.4}
                max={2.5}
                step={0.05}
                onChange={(v) => set({ scale: v })}
                format={(v) => `${v.toFixed(2)}x`}
              />
            </Row>
            <Row label="Opacity">
              <Slider
                value={config.opacity}
                min={0.1}
                max={1}
                step={0.02}
                onChange={(v) => set({ opacity: v })}
                format={(v) => `${Math.round(v * 100)}%`}
              />
            </Row>
            <Row label="Rounding">
              <Slider
                value={config.rounded}
                min={0}
                max={48}
                step={1}
                onChange={(v) => set({ rounded: v })}
                format={(v) => `${v}px`}
              />
            </Row>
            <Row label="Accent">
              <ColorField value={config.accent} onChange={(v) => set({ accent: v })} />
            </Row>
            <Row label="Accent 2">
              <ColorField value={config.accent2} onChange={(v) => set({ accent2: v })} />
            </Row>
          </div>

          {/* Position */}
          <div className="py-1">
            <Row label="Position X">
              <Slider
                value={config.xPct}
                min={1}
                max={99}
                step={0.5}
                onChange={(v) => set({ xPct: v })}
                format={(v) => `${Math.round(v)}%`}
              />
            </Row>
            <Row label="Position Y">
              <Slider
                value={config.yPct}
                min={1}
                max={99}
                step={0.5}
                onChange={(v) => set({ yPct: v })}
                format={(v) => `${Math.round(v)}%`}
              />
            </Row>
            <Row label="Move on screen" hint="Drag the watermark with your mouse">
              <button
                onClick={onEnterDrag}
                className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-3 py-1.5 text-[12px] font-semibold text-cyan-100 transition hover:bg-cyan-500/25"
              >
                Drag mode
              </button>
            </Row>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-black/30 px-5 py-3">
          <button
            onClick={onReset}
            className="rounded-lg px-3 py-2 text-[12px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Reset defaults
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-white/10 px-4 py-2 text-[12px] font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              className="rounded-lg px-4 py-2 text-[12px] font-bold text-white shadow-lg transition hover:brightness-110"
              style={{ background: `linear-gradient(135deg, ${config.accent}, ${config.accent2})` }}
            >
              Save &amp; sync
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
