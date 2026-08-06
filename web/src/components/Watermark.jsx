import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Box, Center, Group, Image, Stack, Text } from '@mantine/core'
import { useUiScale } from '../hooks.js'

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

export default function Watermark({ config, shown = true, editMode, onMove, onMoveEnd, onResize, onDragState }) {
  const ref = useRef(null)
  const dragging = useRef(false)
  const uiScale = useUiScale()
  const [bounds, setBounds] = useState(null)
  const boundsRef = useRef(null)
  boundsRef.current = bounds
  const measureRef = useRef(() => {})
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
  const tileRadius = Math.min(12, 4 + config.rounded * 0.4)

  const renderScale = (logoOnly ? 1 : config.scale) * uiScale
  const left = bounds ? clamp(config.xPct, bounds.minX, bounds.maxX) : config.xPct
  const top = bounds ? clamp(config.yPct, bounds.minY, bounds.maxY) : config.yPct
  return (
    <Box
      ref={ref}
      onMouseDown={startDrag}
      className={config.blink && !editMode && shown ? 'nexdev-blink' : undefined}
      style={{
        position: 'absolute',
        zIndex: 300,
        left: `${left}%`,
        top: `${top}%`,
        transform: 'translate(-50%, -50%)',
        opacity: shown ? config.opacity : 0,
        transition: 'opacity 400ms ease',
        cursor: editMode ? 'grab' : undefined,
        pointerEvents: editMode ? 'auto' : 'none',
        boxShadow: editMode ? '0 0 0 2px rgba(255, 255, 255, 0.7)' : undefined,
        borderRadius: `${config.rounded * renderScale}px`,
      }}
    >
      <Box style={{ zoom: renderScale }}>
        {logoOnly ? (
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
              background:
                'linear-gradient(160deg, rgba(22,22,27,0.94) 0%, rgba(10,10,12,0.96) 60%, rgba(14,14,17,0.94) 100%)',
              boxShadow: `0 12px 40px rgba(0,0,0,0.55), 0 4px 24px ${config.accent}30, inset 0 1px 0 rgba(255,255,255,0.06)`,
            }}
          >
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
