import { useEffect, useState } from 'react'

export const REFERENCE_HEIGHT = 1080

function computeScale() {
  const h = window.innerHeight || REFERENCE_HEIGHT
  return Math.max(0.1, h / REFERENCE_HEIGHT)
}

export function useUiScale() {
  const [scale, setScale] = useState(computeScale)
  useEffect(() => {
    const onResize = () => setScale(computeScale())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return scale
}
