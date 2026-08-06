import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Box, Transition } from '@mantine/core'
import { DEFAULT_CONFIG, mergeConfig, clampConfig } from './config.js'
import { createT } from './locale.js'
import { nui, isBrowser } from './nui.js'
import Watermark from './components/Watermark.jsx'
import AdminPanel from './components/AdminPanel.jsx'
import DragToolbar from './components/DragToolbar.jsx'

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [visible, setVisible] = useState(isBrowser)
  const [panelOpen, setPanelOpen] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [moving, setMoving] = useState(false)
  const [upload, setUpload] = useState({ busy: false, ok: false, message: '' })

  const [uiLocale, setUiLocale] = useState(null)
  const t = useMemo(() => createT(uiLocale), [uiLocale])
  const tRef = useRef(t)
  tRef.current = t

  const baseline = useRef(DEFAULT_CONFIG)
  const editingRef = useRef(false)
  editingRef.current = panelOpen || editMode

  const patch = useCallback((p) => setConfig((c) => clampConfig({ ...c, ...p })), [])

  useEffect(() => {
    if (!isBrowser) return
    baseline.current = DEFAULT_CONFIG
    setPanelOpen(true)
  }, [])

  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data || {}
      switch (d.action) {
        case 'nexdev_watermark:config':
          if (!editingRef.current) setConfig(mergeConfig(DEFAULT_CONFIG, d.config))
          break
        case 'nexdev_watermark:visible':
          setVisible(!!d.visible)
          break
        case 'nexdev_watermark:openPanel': {
          const merged = mergeConfig(DEFAULT_CONFIG, d.config)
          baseline.current = merged
          setConfig(merged)
          if (d.locale) setUiLocale(d.locale)
          setUpload({ busy: false, ok: false, message: '' })
          setEditMode(false)
          setPanelOpen(true)
          break
        }
        case 'nexdev_watermark:closePanel':
          setPanelOpen(false)
          setEditMode(false)
          break
        case 'nexdev_watermark:uploadResult':
          if (d.ok && d.url) {
            setConfig((c) => ({ ...c, logoUrl: d.url, showLogo: true }))
            setUpload({ busy: false, ok: true, message: tRef.current('logo.uploaded') })
          } else {
            setUpload({ busy: false, ok: false, message: d.message || tRef.current('logo.upload_failed') })
          }
          break
        default:
          break
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (editMode) cancelDrag()
      else if (panelOpen) closePanel(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const closePanel = (revert) => {
    if (revert) setConfig(baseline.current)
    setPanelOpen(false)
    setEditMode(false)
    nui('nexdev_watermark:closePanel')
  }

  const saveConfig = () => {
    baseline.current = config
    nui('nexdev_watermark:saveConfig', { config })
    setPanelOpen(false)
    setEditMode(false)
    nui('nexdev_watermark:closePanel')
  }

  const resetDefaults = () => setConfig(DEFAULT_CONFIG)

  const uploadLogo = (payload) => {
    setUpload({ busy: true, ok: false, message: '' })
    nui('nexdev_watermark:uploadLogo', payload)
  }

  const enterDrag = () => {
    setPanelOpen(false)
    setEditMode(true)
  }
  const dragBaseline = useRef(null)
  useEffect(() => {
    if (editMode)
      dragBaseline.current = {
        xPct: config.xPct,
        yPct: config.yPct,
        logoSize: config.logoSize,
        scale: config.scale,
      }
    else setMoving(false)
  }, [editMode])

  const onDragMove = (xPct, yPct) => patch({ xPct, yPct })

  const onDragResize = (steps) => {
    setConfig((c) => {
      if (c.mode === 'logo') {
        const logoSize = Math.min(256, Math.max(32, Math.round(c.logoSize + steps * 8)))
        return { ...c, logoSize }
      }
      const scale = Math.min(2.5, Math.max(0.4, Math.round((c.scale + steps * 0.05) * 100) / 100))
      return { ...c, scale }
    })
  }
  const saveDrag = () => {
    setEditMode(false)
    setPanelOpen(true)
  }
  const cancelDrag = () => {
    if (dragBaseline.current) patch(dragBaseline.current)
    setEditMode(false)
    setPanelOpen(true)
  }

  const showWatermark = editMode || panelOpen || (visible && config.enabled)

  return (
    <Box
      className={isBrowser ? 'browser-bg' : undefined}
      style={{ position: 'relative', height: '100%', width: '100%' }}
    >
      <Watermark
        config={config}
        shown={showWatermark}
        editMode={editMode}
        onMove={onDragMove}
        onMoveEnd={() => {}}
        onResize={onDragResize}
        onDragState={setMoving}
      />

      <Transition mounted={editMode} transition="fade" duration={180} exitDuration={100}>
        {(styles) => (
          <DragToolbar t={t} onSave={saveDrag} onCancel={cancelDrag} dimmed={moving} style={styles} />
        )}
      </Transition>

      <Transition mounted={panelOpen} transition="fade" duration={120} exitDuration={100}>
        {(styles) => (
          <AdminPanel
            config={config}
            t={t}
            set={patch}
            style={panelOpen ? styles : { ...styles, pointerEvents: 'none' }}
            onSave={saveConfig}
            onReset={resetDefaults}
            onClose={() => closePanel(true)}
            onEnterDrag={enterDrag}
            onUploadLogo={uploadLogo}
            upload={upload}
          />
        )}
      </Transition>
    </Box>
  )
}
