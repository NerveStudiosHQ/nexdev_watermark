import { useEffect, useRef, useState } from 'react'
import { resFile } from '../nui.js'

// Live FPS readout using rAF frame deltas.
function useFps(active) {
  const [fps, setFps] = useState(0)
  useEffect(() => {
    if (!active) return
    let raf
    let frames = 0
    let last = performance.now()
    const loop = (now) => {
      frames++
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)))
        frames = 0
        last = now
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active])
  return fps
}

function useClock(active) {
  const [time, setTime] = useState('')
  useEffect(() => {
    if (!active) return
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      )
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [active])
  return time
}

/**
 * The on-screen watermark. When `editMode` is true it becomes draggable and
 * calls onMove(xPct, yPct) as the admin drags it around.
 */
export default function Watermark({ config, editMode, onMove, onMoveEnd }) {
  const ref = useRef(null)
  const dragging = useRef(false)
  const fps = useFps(config.showFps)
  const clock = useClock(config.showClock)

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
      onMoveEnd?.()
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
  }, [editMode, onMove, onMoveEnd])

  const startDrag = (e) => {
    if (!editMode) return
    e.preventDefault()
    dragging.current = true
  }

  const accentGrad = `linear-gradient(135deg, ${config.accent} 0%, ${config.accent2} 100%)`

  return (
    <div
      ref={ref}
      onMouseDown={startDrag}
      className={[
        'absolute flex items-center gap-2.5 px-3.5 py-2.5 backdrop-blur-md',
        'border border-white/10 shadow-2xl text-white',
        editMode ? 'cursor-grab ring-2 ring-cyan-400/70' : 'pointer-events-none',
        config.blink && !editMode ? 'nex-blink' : '',
      ].join(' ')}
      style={{
        left: `${config.xPct}%`,
        top: `${config.yPct}%`,
        transform: `translate(-50%, -50%) scale(${config.scale})`,
        transformOrigin: 'center',
        opacity: config.opacity,
        borderRadius: `${config.rounded}px`,
        background:
          'linear-gradient(180deg, rgba(15,17,26,0.82) 0%, rgba(10,11,18,0.88) 100%)',
        boxShadow: `0 8px 30px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.04) inset`,
      }}
    >
      {/* Accent glyph / logo (falls back to the bundled logo when no URL is set) */}
      {config.showLogo ? (
        <img
          src={config.logoUrl || resFile('img/logo.png')}
          alt=""
          draggable={false}
          className="h-9 w-9 rounded-lg object-cover"
          style={{ boxShadow: `0 0 14px ${config.accent}55` }}
        />
      ) : (
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-black tracking-tighter"
          style={{ background: accentGrad, boxShadow: `0 0 14px ${config.accent}55` }}
        >
          {(config.text || 'N').slice(0, 2).toUpperCase()}
        </div>
      )}

      {/* Text block */}
      {config.showText && (
        <div className="flex flex-col leading-tight">
          <span
            className="text-[13px] font-extrabold tracking-wide"
            style={{
              backgroundImage: accentGrad,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {config.text || 'NEX'}
          </span>
          {config.subText ? (
            <span className="text-[10px] font-medium text-slate-300/80">
              {config.subText}
            </span>
          ) : null}
        </div>
      )}

      {/* Live readouts */}
      {(config.showClock || config.showFps) && (
        <div className="ml-1 flex flex-col items-end gap-0.5 border-l border-white/10 pl-2.5 leading-none">
          {config.showClock && (
            <span className="font-mono text-[11px] font-semibold text-slate-100 tabular-nums">
              {clock}
            </span>
          )}
          {config.showFps && (
            <span className="font-mono text-[10px] font-medium text-emerald-300/90 tabular-nums">
              {fps} FPS
            </span>
          )}
        </div>
      )}
    </div>
  )
}
