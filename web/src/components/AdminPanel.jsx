import { useEffect, useRef, useState } from 'react'
import {
  Icon,
  Card,
  Row,
  Segmented,
  Toggle,
  TextField,
  Slider,
  ColorField,
  PrimaryButton,
  OutlineButton,
} from './controls.jsx'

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

const TABS = [
  { id: 'general', label: 'General', icon: 'sliders' },
  { id: 'display', label: 'Display', icon: 'badge' },
  { id: 'logo', label: 'Logo', icon: 'image' },
  { id: 'style', label: 'Style', icon: 'sparkle' },
  { id: 'position', label: 'Position', icon: 'move' },
]

/* Mantine NavLink: flat row, raised neutral background when active. */
function TabItem({ icon, label, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 h-10 px-3 rounded-[8px] cursor-pointer transition-colors ${
        active ? 'bg-[#2c2e33] text-white' : 'text-[#909296] hover:bg-[#25262b] hover:text-[#c1c2c5]'
      }`}
    >
      <Icon name={icon} className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.75} />
      <span className="text-[14px] font-medium">{label}</span>
    </div>
  )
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
  const contentRef = useRef(null)

  // Tab switching runs in two phases: the sidebar highlights the target
  // immediately, the old content plays its exit animation, then the content
  // swaps and plays the entrance. targetRef always holds the latest click so
  // rapid switching settles on the right tab.
  const [activeTab, setActiveTab] = useState('general') // sidebar highlight
  const [shownTab, setShownTab] = useState('general') // rendered content
  const [tabAnim, setTabAnim] = useState('in')
  const targetRef = useRef('general')

  const switchTab = (id) => {
    if (id === targetRef.current) return
    targetRef.current = id
    setActiveTab(id)
    setTabAnim('out')
    setTimeout(() => {
      setShownTab(targetRef.current)
      setTabAnim('in')
    }, 140)
  }

  const logoOnly = config.mode === 'logo'

  // The display-mode switch animates like a tab change: the segmented pill
  // and the live watermark react immediately, while the dependent content
  // below plays exit/entrance animations around the swap.
  const [shownMode, setShownMode] = useState(config.mode || 'badge')
  const [modeAnim, setModeAnim] = useState('in')
  const modeTargetRef = useRef(null)

  const changeMode = (v) => {
    const current = modeTargetRef.current ?? (config.mode || 'badge')
    if (v === current) return
    set({ mode: v })
    const firstSwitch = modeTargetRef.current === null
    modeTargetRef.current = v
    setModeAnim('out')
    // Scroll home during the exit so the shorter content never jumps.
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    if (firstSwitch) {
      setTimeout(() => {
        setShownMode(modeTargetRef.current)
        setModeAnim('in')
        modeTargetRef.current = null
      }, 140)
    }
  }

  // External mode changes (reset defaults, panel reopen) snap the content.
  useEffect(() => {
    if (modeTargetRef.current) return
    setShownMode(config.mode || 'badge')
  }, [config.mode])

  // Peek: while a slider is being dragged the panel fades out so the live
  // watermark is fully visible; it returns solid on release.
  const [peek, setPeek] = useState(false)
  const startPeek = () => setPeek(true)
  useEffect(() => {
    if (!peek) return
    const end = () => setPeek(false)
    window.addEventListener('mouseup', end)
    window.addEventListener('blur', end)
    return () => {
      window.removeEventListener('mouseup', end)
      window.removeEventListener('blur', end)
    }
  }, [peek])

  const pickFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const payload = await readFile(file)
    onUploadLogo(payload)
    e.target.value = ''
  }

  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center p-6">
      <div
        className={`nex-panel-in relative w-[800px] max-w-full flex flex-col overflow-hidden rounded-[12px] border border-[#2c2e33] bg-[#1a1b1e] text-[#c1c2c5] shadow-[0_20px_60px_rgba(0,0,0,0.65)] transition-opacity duration-200 ease-out ${
          peek ? 'opacity-[0.15]' : 'opacity-100'
        }`}
        style={{ height: 'min(480px, 88vh)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-[56px] px-4 border-b border-[#2c2e33] bg-[#141517] flex-shrink-0">
          <div className="flex items-center gap-1">
            {/* The wordmark has generous transparent margins baked into the
                canvas, so it renders large with negative margins to line up
                optically with the header padding. */}
            <img
              src="https://r2.fivemanage.com/R7IAid9kRm2Lfcw4iVs2o/ZEX-dev-banner-1000x1000-removebg-preview.png"
              alt=""
              draggable={false}
              className="h-12 w-12 object-contain -ml-2"
            />
            <span className="text-[14px] font-semibold text-white whitespace-nowrap">Watermark Editor</span>
          </div>
          <div
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#909296] cursor-pointer hover:bg-[#25262b] hover:text-white transition-colors"
          >
            <Icon name="close" className="w-4 h-4" />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0">
          {/* Sidebar */}
          <div className="relative w-[212px] flex-shrink-0 flex flex-col border-r border-[#2c2e33] bg-[#141517] p-3">
            <div className="flex flex-col gap-1">
              {TABS.map((t) => (
                <TabItem
                  key={t.id}
                  icon={t.icon}
                  label={t.label}
                  active={activeTab === t.id}
                  onClick={() => switchTab(t.id)}
                />
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="relative flex-1 flex flex-col min-w-0">
          <div
            key={shownTab}
            ref={contentRef}
            className={`${tabAnim === 'out' ? 'nex-tab-out' : 'nex-tab-in'} flex-1 overflow-y-auto [scrollbar-gutter:stable] px-5 pt-5 pb-4 flex flex-col gap-3 min-h-0`}
          >
            {shownTab === 'general' && (
              <Card>
                <Row label="Enabled" hint="Show the watermark for everyone">
                  <Toggle checked={config.enabled} onChange={(v) => set({ enabled: v })} />
                </Row>
                <Row label="Blink" hint="Slow pulse to draw less attention">
                  <Toggle checked={config.blink} onChange={(v) => set({ blink: v })} />
                </Row>
                <Row label="Hide on direct messages" hint="Announcements hide automatically">
                  <Slider
                    value={config.txHideDuration}
                    min={1000}
                    max={30000}
                    step={500}
                    onChange={(v) => set({ txHideDuration: v })}
                    onDragStart={startPeek}
                    format={(v) => `${(v / 1000).toFixed(1)}s`}
                  />
                </Row>
              </Card>
            )}

            {shownTab === 'display' && (
              <>
                <Segmented
                  value={config.mode || 'badge'}
                  onChange={changeMode}
                  options={[
                    { value: 'badge', label: 'Logo with text' },
                    { value: 'logo', label: 'Logo only' },
                  ]}
                />
                <div
                  key={shownMode}
                  className={`${modeAnim === 'out' ? 'nex-tab-out' : 'nex-tab-in'} flex flex-col gap-3`}
                >
                  <p className="px-1 text-[12px] leading-relaxed text-[#909296]">
                    {shownMode === 'logo'
                      ? 'Only the logo image is shown, at the size set in the Logo tab.'
                      : 'Shows the badge card with your logo or monogram next to the text.'}
                  </p>
                  {shownMode !== 'logo' && (
                    <Card>
                      <Row label="Show text">
                        <Toggle checked={config.showText} onChange={(v) => set({ showText: v })} />
                      </Row>
                      <Row label="Title">
                        <TextField value={config.text} onChange={(v) => set({ text: v })} placeholder="Nex" />
                      </Row>
                      <Row label="Subtitle">
                        <TextField
                          value={config.subText}
                          onChange={(v) => set({ subText: v })}
                          placeholder="nex_watermark"
                        />
                      </Row>
                      <Row label="Show logo" hint="Use an image instead of the monogram">
                        <Toggle checked={config.showLogo} onChange={(v) => set({ showLogo: v })} />
                      </Row>
                    </Card>
                  )}
                </div>
              </>
            )}

            {shownTab === 'logo' && (
              <Card>
                <Row label="Logo URL">
                  <TextField
                    value={config.logoUrl}
                    onChange={(v) => set({ logoUrl: v })}
                    placeholder="https://…"
                  />
                </Row>
                <Row label="Upload image" hint="Hosted via FiveManage">
                  <input ref={fileRef} type="file" accept="image/*" onChange={pickFile} className="hidden" />
                  <OutlineButton small disabled={upload.busy} onClick={() => fileRef.current?.click()}>
                    <Icon name="upload" className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {upload.busy ? 'Uploading…' : 'Choose file'}
                  </OutlineButton>
                </Row>
                {logoOnly && (
                  <Row label="Logo size" hint="Height in pixels, width keeps the aspect ratio">
                    <Slider
                      value={config.logoSize}
                      min={32}
                      max={256}
                      step={2}
                      onChange={(v) => set({ logoSize: v })}
                      onDragStart={startPeek}
                      format={(v) => `${v}px`}
                    />
                  </Row>
                )}
                {upload.message ? (
                  <div
                    className={`py-2.5 text-right text-[12px] ${
                      upload.ok ? 'text-[#909296] font-medium' : 'text-white font-semibold'
                    }`}
                  >
                    {upload.message}
                  </div>
                ) : null}
              </Card>
            )}

            {shownTab === 'style' && (
              <>
                <Card>
                  {!logoOnly && (
                    <Row label="Scale">
                      <Slider
                        value={config.scale}
                        min={0.4}
                        max={2.5}
                        step={0.05}
                        onChange={(v) => set({ scale: v })}
                        onDragStart={startPeek}
                        format={(v) => `${v.toFixed(2)}x`}
                      />
                    </Row>
                  )}
                  <Row label="Opacity">
                    <Slider
                      value={config.opacity}
                      min={0.1}
                      max={1}
                      step={0.02}
                      onChange={(v) => set({ opacity: v })}
                      onDragStart={startPeek}
                      format={(v) => `${Math.round(v * 100)}%`}
                    />
                  </Row>
                  <Row label="Corner radius">
                    <Slider
                      value={config.rounded}
                      min={0}
                      max={48}
                      step={1}
                      onChange={(v) => set({ rounded: v })}
                      onDragStart={startPeek}
                      format={(v) => `${v}px`}
                    />
                  </Row>
                </Card>
                {!logoOnly && (
                  <Card>
                    <Row label="Accent" hint="Drives the tile, glow and panel details">
                      <ColorField value={config.accent} onChange={(v) => set({ accent: v })} />
                    </Row>
                    <Row label="Second accent">
                      <ColorField value={config.accent2} onChange={(v) => set({ accent2: v })} />
                    </Row>
                  </Card>
                )}
              </>
            )}

            {shownTab === 'position' && (
              <>
                <Card>
                  <Row label="Horizontal">
                    <Slider
                      value={config.xPct}
                      min={1}
                      max={99}
                      step={0.5}
                      onChange={(v) => set({ xPct: v })}
                      onDragStart={startPeek}
                      format={(v) => `${Math.round(v)}%`}
                    />
                  </Row>
                  <Row label="Vertical">
                    <Slider
                      value={config.yPct}
                      min={1}
                      max={99}
                      step={0.5}
                      onChange={(v) => set({ yPct: v })}
                      onDragStart={startPeek}
                      format={(v) => `${Math.round(v)}%`}
                    />
                  </Row>
                </Card>
                <Card>
                  <Row label="Move on screen" hint="Drag the watermark anywhere with your mouse">
                    <OutlineButton small onClick={onEnterDrag}>
                      <Icon name="move" className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Drag mode
                    </OutlineButton>
                  </Row>
                </Card>
              </>
            )}
          </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-[#2c2e33]">
              <OutlineButton onClick={onReset}>
                <Icon name="reset" className="w-4 h-4" strokeWidth={1.75} />
                Reset defaults
              </OutlineButton>
              <PrimaryButton onClick={onSave}>
                Save changes
              </PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
