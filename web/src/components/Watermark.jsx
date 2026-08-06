import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Box, Center, Group, Image, Stack, Text } from '@mantine/core'
import { useUiScale } from '../hooks.js'

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/**
 * The on-screen watermark. Two display modes:
 * - badge: logo/monogram + text inside the dark card
 * - logo:  just the logo image at a fixed height (width keeps its aspect ratio)
 * When `editMode` is true it becomes draggable and calls onMove(xPct, yPct)
 * as the admin drags it around; the scroll wheel calls onResize(steps) so the
 * size can be adjusted without leaving drag mode.
 *
 * Position is the CENTER as a viewport percentage and all pixel sizes scale
 * with viewportHeight/1080, so a saved config renders in the same relative
 * spot at the same relative size on every game resolution. On top of that,
 * the rendered position is clamped against the measured box so the watermark
 * can never hang off screen — even for configs saved on a wider aspect ratio.
 */
export default function Watermark({ config, shown = true, editMode, onMove, onMoveEnd, onResize, onDragState }) {
  const ref = useRef(null)
  const dragging = useRef(false)
  const uiScale = useUiScale()

  // Viewport-percentage bounds for the box center that keep the whole box on
  // screen. Measured from the rendered element (getBoundingClientRect includes
  // the zoom scaling) — null until the first measure.
  const [bounds, setBounds] = useState(null)
  const boundsRef = useRef(null)
  boundsRef.current = bounds
  const measureRef = useRef(() => {})

  // Re-measure after every render (content, mode, scale or logo size may have
  // changed) plus on viewport resize and async image loads. The equality guard
  // keeps the setState from looping: position doesn't affect the box size.
  useLayoutEffect(() => {
    const measure = () => {
      const el = ref.current
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (!el || !vw || !vh) return
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      const halfX = (r.width / 2 / vw) * 100
      const halfY = (r.height / 2 / vh) * 100
      const next = {
        minX: Math.min(50, halfX),
        maxX: Math.max(50, 100 - halfX),
        minY: Math.min(50, halfY),
        maxY: Math.max(50, 100 - halfY),
      }
      setBounds((prev) =>
        prev &&
        prev.minX === next.minX &&
        prev.maxX === next.maxX &&
        prev.minY === next.minY &&
        prev.maxY === next.maxY
          ? prev
          : next,
      )
    }
    measureRef.current = measure
    measure()
  })

  useEffect(() => {
    const onResize = () => measureRef.current()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (!editMode) return

    const move = (e) => {
      if (!dragging.current) return
      const b = boundsRef.current
      const xPct = clamp((e.clientX / window.innerWidth) * 100, b ? b.minX : 1, b ? b.maxX : 99)
      const yPct = clamp((e.clientY / window.innerHeight) * 100, b ? b.minY : 1, b ? b.maxY : 99)
      onMove?.(xPct, yPct)
    }
    const up = () => {
      if (!dragging.current) return
      dragging.current = false
      onDragState?.(false)
      onMoveEnd?.()
    }
    // Wheel resizes from anywhere on screen — no need to hover the watermark.
    const wheel = (e) => {
      if (!e.deltaY) return
      onResize?.(e.deltaY < 0 ? 1 : -1)
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    window.addEventListener('wheel', wheel, { passive: true })
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('wheel', wheel)
    }
  }, [editMode, onMove, onMoveEnd, onResize, onDragState])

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

  // Scaling uses layout zoom, not a CSS transform: a transform rasterizes the
  // content at layout size and stretches it, which blurs text and the logo
  // image at non-1080p resolutions. Zoom re-lays-out at the final size, so
  // text and images stay crisp. The center anchor is unaffected either way.
  const renderScale = (logoOnly ? 1 : config.scale) * uiScale
  const left = bounds ? clamp(config.xPct, bounds.minX, bounds.maxX) : config.xPct
  const top = bounds ? clamp(config.yPct, bounds.minY, bounds.maxY) : config.yPct

  return (
    <Box
      ref={ref}
      onMouseDown={startDrag}
      // Blink pauses while hidden so the opacity fade is not overridden.
      className={config.blink && !editMode && shown ? 'nexdev-blink' : undefined}
      style={{
        position: 'absolute',
        // A high z-index keeps the watermark above the admin panel while
        // editing — it stays click-through, so it never blocks the controls.
        zIndex: 300,
        left: `${left}%`,
        top: `${top}%`,
        transform: 'translate(-50%, -50%)',
        opacity: shown ? config.opacity : 0,
        transition: 'opacity 400ms ease',
        cursor: editMode ? 'grab' : undefined,
        pointerEvents: editMode ? 'auto' : 'none',
        boxShadow: editMode ? '0 0 0 2px rgba(255, 255, 255, 0.7)' : undefined,
        // Matches the zoomed content radius so the edit-mode ring hugs it.
        borderRadius: `${config.rounded * renderScale}px`,
      }}
    >
      {/* Logo-only sizes via logoSize, so the badge scale does not apply. */}
      <Box style={{ zoom: renderScale }}>
        {logoOnly ? (
          /* Bare image — no card, border, or shadow, like a broadcast watermark.
             Falls back to the monogram tile until a logo URL is set. */
          logoSrc ? (
            <Image
              className="nexdev-fade-in"
              src={logoSrc}
              alt=""
              draggable={false}
              onLoad={() => measureRef.current()}
              h={config.logoSize}
              w="auto"
              fit="contain"
              radius={config.rounded}
              style={{ maxWidth: 'none' }}
            />
          ) : (
            <Center
              className="nexdev-fade-in"
              w={config.logoSize}
              h={config.logoSize}
              fw={700}
              c="white"
              style={{
                fontSize: `${Math.round(config.logoSize * 0.34)}px`,
                borderRadius: `${config.rounded}px`,
                background: accentGrad,
              }}
            >
              {(config.text || 'N').slice(0, 2)}
            </Center>
          )
        ) : (
          <Group
            className="nexdev-fade-in"
            gap={12}
            wrap="nowrap"
            p={10}
            pr={config.showText ? 18 : 10}
            c="white"
            style={{
              position: 'relative',
              overflow: 'hidden',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: `${config.rounded}px`,
              // No backdrop-filter — FiveM CEF renders it as an opaque black box.
              background:
                'linear-gradient(160deg, rgba(22,22,27,0.94) 0%, rgba(10,10,12,0.96) 60%, rgba(14,14,17,0.94) 100%)',
              boxShadow: `0 12px 40px rgba(0,0,0,0.55), 0 4px 24px ${config.accent}30, inset 0 1px 0 rgba(255,255,255,0.06)`,
            }}
          >
            {/* Soft sheen across the top of the card */}
            <Box
              aria-hidden
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 45%)',
              }}
            />

            {/* Logo keeps its aspect ratio — 40px tall, wide logos grow up to
                160px instead of being cropped into a square. Falls back to the
                monogram tile when no URL is set. */}
            {config.showLogo && logoSrc ? (
              <Image
                src={logoSrc}
                alt=""
                draggable={false}
                onLoad={() => measureRef.current()}
                h={40}
                w="auto"
                fit="contain"
                style={{
                  position: 'relative',
                  flexShrink: 0,
                  maxWidth: '160px',
                  borderRadius: `${tileRadius}px`,
                }}
              />
            ) : (
              <Center
                w={40}
                h={40}
                fz={15}
                fw={700}
                style={{
                  position: 'relative',
                  flexShrink: 0,
                  borderRadius: `${tileRadius}px`,
                  background: accentGrad,
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -8px 14px rgba(0,0,0,0.22), 0 4px 14px ${config.accent}45`,
                }}
              >
                {(config.text || 'N').slice(0, 2)}
              </Center>
            )}

            {/* Text block */}
            {config.showText && (
              <Stack gap={3} miw={0} justify="center" style={{ position: 'relative' }}>
                <Text fz={14} fw={600} c="white" lh={1.15}>
                  {config.text || 'Nex'}
                </Text>
                {config.subText ? (
                  <Group gap={6} wrap="nowrap">
                    <Box
                      w={5}
                      h={5}
                      style={{
                        borderRadius: '50%',
                        flexShrink: 0,
                        background: accentGrad,
                        boxShadow: `0 0 6px ${config.accent}80`,
                      }}
                    />
                    <Text fz={11} fw={500} c="rgba(255,255,255,0.5)" lh={1.15}>
                      {config.subText}
                    </Text>
                  </Group>
                ) : null}
              </Stack>
            )}
          </Group>
        )}
      </Box>
    </Box>
  )
}
