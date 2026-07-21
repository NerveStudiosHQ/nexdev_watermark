// Shared default config. Mirrors config.json on the Lua side.
// Position (xPct/yPct) is the CENTER of the watermark as a percentage of the
// viewport, which makes drag-to-move intuitive and resolution independent.
export const DEFAULT_CONFIG = {
  enabled: true,
  // 'badge' = logo/monogram + text card; 'logo' = just the logo image
  mode: 'logo',
  text: 'Nex',
  subText: 'nexdev_watermark',
  showText: true,
  showLogo: false,
  logoUrl: 'https://r2.fivemanage.com/R7IAid9kRm2Lfcw4iVs2o/ZEX-dev-banner-1000x1000-removebg-preview.png',
  // Rendered height (px) of the image in logo-only mode; width keeps aspect.
  logoSize: 256,
  xPct: 13.33333333333333,
  yPct: 14.81481481481481,
  scale: 1,
  opacity: 0.92,
  accent: '#7c3aed',
  accent2: '#22d3ee',
  rounded: 20,
  blink: false,
  // How long (ms) to hide the watermark when a txAdmin announcement / DM shows.
  txHideDuration: 12000,
}

export function mergeConfig(base, patch) {
  return { ...DEFAULT_CONFIG, ...(base || {}), ...(patch || {}) }
}

export function clampConfig(c) {
  const out = { ...c }
  out.mode = out.mode === 'logo' ? 'logo' : 'badge'
  out.logoSize = Math.min(512, Math.max(16, Number(out.logoSize) || DEFAULT_CONFIG.logoSize))
  out.xPct = Math.min(99, Math.max(1, Number(out.xPct) || DEFAULT_CONFIG.xPct))
  out.yPct = Math.min(99, Math.max(1, Number(out.yPct) || DEFAULT_CONFIG.yPct))
  out.scale = Math.min(2.5, Math.max(0.4, Number(out.scale) || 1))
  out.opacity = Math.min(1, Math.max(0.1, Number(out.opacity) || 1))
  out.rounded = Math.min(48, Math.max(0, Number(out.rounded) || 0))
  out.txHideDuration = Math.min(
    60000,
    Math.max(1000, Number(out.txHideDuration) || DEFAULT_CONFIG.txHideDuration),
  )
  return out
}
