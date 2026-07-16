import { useEffect, useRef } from 'react'

/**
 * The on-screen watermark. Two display modes:
 * - badge: logo/monogram + text inside the dark card
 * - logo:  just the logo image at a fixed height (width keeps its aspect ratio)
 * When `editMode` is true it becomes draggable and calls onMove(xPct, yPct)
 * as the admin drags it around.
 */
export default function Watermark({ config, shown = true, editMode, onMove, onMoveEnd, onDragState }) {
  const ref = useRef(null)
  const dragging = useRef(false)

  useEffect(() => {
    if (!editMode) return

    const move = (e) => {
      if (!dragging.current) return
      const xPct = Math.min(99, Math.max(1, (e.clientX / window.innerWidth) * 100))
      const yPct = Math.min(99, Math.max(1, (e.clientY / window.innerHeight) * 100))
      onMove?.(xPct, yPct)
    }
    const up = () => {
      if (!dragging.current) return
      dragging.current = false
      onDragState?.(false)
      onMoveEnd?.()
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
  }, [editMode, onMove, onMoveEnd, onDragState])

  const startDrag = (e) => {
    if (!editMode) return
    e.preventDefault()
    dragging.current = true
    onDragState?.(true)
  }

  const logoOnly = config.mode === 'logo'
  const logoSrc = config.logoUrl
  const accentGrad = `linear-gradient(135deg, ${config.accent} 0%, ${config.accent2} 100%)`
  // Inner tile rounding follows the card rounding so square stays square.
  const tileRadius = Math.min(12, 4 + config.rounded * 0.4)

  return (
    <div
      ref={ref}
      onMouseDown={startDrag}
      className={[
        // z-50 keeps the watermark above the admin panel while editing —
        // it stays click-through, so it never blocks the controls beneath.
        'absolute z-50',
        editMode ? 'cursor-grab ring-2 ring-white/70' : 'pointer-events-none',
        // Blink pauses while hidden so the opacity fade is not overridden.
        config.blink && !editMode && shown ? 'nex-blink' : '',
      ].join(' ')}
      style={{
        left: `${config.xPct}%`,
        top: `${config.yPct}%`,
        // Logo-only sizes via logoSize, so the badge scale does not apply.
        transform: logoOnly
          ? 'translate(-50%, -50%)'
          : `translate(-50%, -50%) scale(${config.scale})`,
        transformOrigin: 'center',
        opacity: shown ? config.opacity : 0,
        transition: 'opacity 400ms ease',
        borderRadius: `${config.rounded}px`,
      }}
    >
      {logoOnly ? (
        /* Bare image — no card, border, or shadow, like a broadcast watermark.
           Falls back to the monogram tile until a logo URL is set. */
        logoSrc ? (
          <img
            src={logoSrc}
            alt=""
            draggable={false}
            className="nex-fade-in block max-w-none"
            style={{
              height: `${config.logoSize}px`,
              width: 'auto',
              borderRadius: `${config.rounded}px`,
            }}
          />
        ) : (
          <div
            className="nex-fade-in flex items-center justify-center font-bold text-white"
            style={{
              height: `${config.logoSize}px`,
              width: `${config.logoSize}px`,
              fontSize: `${Math.round(config.logoSize * 0.34)}px`,
              borderRadius: `${config.rounded}px`,
              background: accentGrad,
            }}
          >
            {(config.text || 'N').slice(0, 2)}
          </div>
        )
      ) : (
        <div
          className={`nex-fade-in relative flex items-center gap-3 overflow-hidden border border-white/[0.08] text-white p-2.5 ${
            config.showText ? 'pr-[18px]' : ''
          }`}
          style={{
            borderRadius: `${config.rounded}px`,
            // No backdrop-filter — FiveM CEF renders it as an opaque black box.
            background:
              'linear-gradient(160deg, rgba(22,22,27,0.94) 0%, rgba(10,10,12,0.96) 60%, rgba(14,14,17,0.94) 100%)',
            boxShadow: `0 12px 40px rgba(0,0,0,0.55), 0 4px 24px ${config.accent}30, inset 0 1px 0 rgba(255,255,255,0.06)`,
          }}
        >
          {/* Soft sheen across the top of the card */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 45%)',
            }}
          />

          {/* Logo keeps its aspect ratio — 40px tall, wide logos grow up to
              160px instead of being cropped into a square. Falls back to the
              monogram tile when no URL is set. */}
          {config.showLogo && logoSrc ? (
            <img
              src={logoSrc}
              alt=""
              draggable={false}
              className="relative h-10 w-auto max-w-[160px] flex-shrink-0 object-contain"
              style={{ borderRadius: `${tileRadius}px` }}
            />
          ) : (
            <div
              className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center text-[15px] font-bold"
              style={{
                borderRadius: `${tileRadius}px`,
                background: accentGrad,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -8px 14px rgba(0,0,0,0.22), 0 4px 14px ${config.accent}45`,
              }}
            >
              {(config.text || 'N').slice(0, 2)}
            </div>
          )}

          {/* Text block */}
          {config.showText && (
            <div className="relative flex flex-col justify-center leading-tight min-w-0">
              <span className="text-[14px] font-semibold text-white">{config.text || 'Nex'}</span>
              {config.subText ? (
                <span className="mt-[3px] flex items-center gap-1.5 text-[11px] font-medium text-white/50">
                  <span
                    className="h-[5px] w-[5px] rounded-full flex-shrink-0"
                    style={{ background: accentGrad, boxShadow: `0 0 6px ${config.accent}80` }}
                  />
                  {config.subText}
                </span>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
