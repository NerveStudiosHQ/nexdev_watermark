import { useEffect, useRef, useState } from 'react'

// All pixel sizes in the UI (logoSize, badge dimensions, panel layout) are
// authored against a 1080p screen. Scaling everything by viewportHeight/1080
// keeps the watermark and editor occupying the same relative screen area at
// any game resolution — 2560x1440, 1920x1080, ultrawide, all render alike.
export const REFERENCE_HEIGHT = 1080

function computeScale() {
  const h = window.innerHeight || REFERENCE_HEIGHT
  return Math.max(0.1, h / REFERENCE_HEIGHT)
}

// Live UI scale factor. CEF fires a window resize when the player changes the
// game resolution, so this updates without a reload.
export function useUiScale() {
  const [scale, setScale] = useState(computeScale)
  useEffect(() => {
    const onResize = () => setScale(computeScale())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return scale
}

// Presence helper for fast CSS fades (same pattern as nexdev_donatorsystem).
// Keeps a node mounted briefly after `open` flips false so the .nexdev-fade-out
// animation can play, then unmounts it. Pair with:
//   const mounted = useFadePresence(open)
//   if (!mounted) return null
//   <div className={open ? 'nexdev-fade-in' : 'nexdev-fade-out'} />
export function useFadePresence(open, outMs = 100) {
  const [mounted, setMounted] = useState(open)
  const timer = useRef(null)
  useEffect(() => {
    clearTimeout(timer.current)
    if (open) setMounted(true)
    else timer.current = setTimeout(() => setMounted(false), outMs)
    return () => clearTimeout(timer.current)
  }, [open, outMs])
  return mounted
}
