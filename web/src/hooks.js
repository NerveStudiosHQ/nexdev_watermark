import { useEffect, useState } from 'react'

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
