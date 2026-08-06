import { useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  CloseButton,
  ColorInput,
  FileButton,
  Flex,
  Group,
  NavLink,
  Paper,
  ScrollArea,
  SegmentedControl,
  Stack,
  Switch,
  Text,
  TextInput,
  Transition,
} from '@mantine/core'
import {
  Droplet,
  IdCard,
  Image,
  Move,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react'
import { createT } from '../locale.js'
import { useUiScale } from '../hooks.js'
import { CONTROL_HEIGHT } from '../theme.js'
import { Row, SettingsCard, ValueSlider } from './controls.jsx'

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      resolve({
        name: file.name,
        mime: file.type || 'image/png',
        base64: result.slice(result.indexOf(',') + 1),
      })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const TABS = [
  { id: 'general', Icon: SlidersHorizontal },
  { id: 'display', Icon: IdCard },
  { id: 'logo', Icon: Image },
  { id: 'style', Icon: Sparkles },
  { id: 'position', Icon: Move },
]

const SLIDE_IN = {
  in: { opacity: 1, transform: 'translateY(0)' },
  out: { opacity: 0, transform: 'translateY(14px)' },
  transitionProperty: 'opacity, transform',
}
const SLIDE_OUT = {
  in: { opacity: 1, transform: 'translateY(0)' },
  out: { opacity: 0, transform: 'translateY(-10px)' },
  transitionProperty: 'opacity, transform',
}
const EXIT_MS = 140
const SWAP_MS = 150

const BORDER = '1px solid var(--mantine-color-dark-4)'

export default function AdminPanel({
  config,
  t = createT(null),
  set,
  style,
  onSave,
  onReset,
  onClose,
  onEnterDrag,
  onUploadLogo,
  upload,
}) {
  const viewportRef = useRef(null)
  const resetFileRef = useRef(null)
  const uiScale = useUiScale()

  const [popoverTarget, setPopoverTarget] = useState(null)

  const [activeTab, setActiveTab] = useState('general')
  const [shownTab, setShownTab] = useState('general')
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
    }, SWAP_MS)
  }

  const logoOnly = config.mode === 'logo'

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
    viewportRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    if (firstSwitch) {
      setTimeout(() => {
        setShownMode(modeTargetRef.current)
        setModeAnim('in')
        modeTargetRef.current = null
      }, SWAP_MS)
    }
  }

  useEffect(() => {
    if (modeTargetRef.current) return
    setShownMode(config.mode || 'badge')
  }, [config.mode])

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

  const pickFile = async (file) => {
    if (!file) return
    const payload = await readFile(file)
    onUploadLogo(payload)
    resetFileRef.current?.()
  }

  const colorPopover = {
    withinPortal: true,
    portalProps: { target: popoverTarget ?? undefined },
    position: 'bottom-end',
  }

  return (
    <Box
      ref={setPopoverTarget}
      p="lg"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'auto',
        zoom: uiScale !== 1 ? uiScale : undefined,
        ...style,
      }}
    >
      <Paper
        w={1000}
        maw="100%"
        radius={15}
        withBorder
        bg="dark.7"
        style={{
          height: 'min(600px, 92vh)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          opacity: peek ? 0.15 : 1,
          transition: 'opacity 200ms ease',
        }}
      >
        <Group
          justify="space-between"
          wrap="nowrap"
          h={75}
          px="lg"
          style={{ borderBottom: BORDER, flexShrink: 0 }}
        >
          <Group gap={13} wrap="nowrap" miw={0}>
            <Droplet size={22} strokeWidth={1.75} color="var(--mantine-color-white)" />
            <Stack gap={2} miw={0}>
              <Text size="lg" fw={600} c="white" lh={1.2} style={{ letterSpacing: '-0.01em' }}>
                {t('title')}
              </Text>
              <Text size="xs" c="dimmed" lh={1.25} truncate>
                {t('subtitle')}
              </Text>
            </Stack>
          </Group>
          <CloseButton size="lg" radius="md" c="dimmed" onClick={onClose} />
        </Group>
        <Flex flex={1} mih={0}>
          <Box
            w={245}
            p={10}
            style={{ flexShrink: 0, borderRight: BORDER }}
          >
            <Stack gap={2}>
              {TABS.map((tab) => (
                <NavLink
                  key={tab.id}
                  h={CONTROL_HEIGHT}
                  active={activeTab === tab.id}
                  c={activeTab === tab.id ? 'white' : 'dimmed'}
                  label={t(`tabs.${tab.id}`)}
                  leftSection={<tab.Icon size={20} strokeWidth={1.75} />}
                  onClick={() => switchTab(tab.id)}
                />
              ))}
            </Stack>
          </Box>
          <Flex direction="column" flex={1} miw={0}>
            <ScrollArea flex={1} mih={0} viewportRef={viewportRef} offsetScrollbars="y">
              <Transition
                mounted={tabAnim === 'in'}
                transition={tabAnim === 'in' ? SLIDE_IN : SLIDE_OUT}
                duration={280}
                exitDuration={EXIT_MS}
                timingFunction="cubic-bezier(0.22, 1, 0.36, 1)"
              >
                {(styles) => (
                  <Stack key={shownTab} gap="sm" px="lg" pt="lg" pb="md" style={styles}>
                    {shownTab === 'general' && (
                      <SettingsCard>
                        <Row label={t('general.enabled')} hint={t('general.enabled_hint')}>
                          <Switch
                            checked={config.enabled}
                            onChange={(e) => set({ enabled: e.currentTarget.checked })}
                          />
                        </Row>
                        <Row label={t('general.blink')} hint={t('general.blink_hint')}>
                          <Switch
                            checked={config.blink}
                            onChange={(e) => set({ blink: e.currentTarget.checked })}
                          />
                        </Row>
                        <Row label={t('general.dm_hide')} hint={t('general.dm_hide_hint')}>
                          <ValueSlider
                            value={config.txHideDuration}
                            min={1000}
                            max={30000}
                            step={500}
                            onChange={(v) => set({ txHideDuration: v })}
                            onDragStart={startPeek}
                            format={(v) => `${(v / 1000).toFixed(1)}s`}
                          />
                        </Row>
                      </SettingsCard>
                    )}
                    {shownTab === 'display' && (
                      <>
                        <SegmentedControl
                          value={config.mode || 'badge'}
                          onChange={changeMode}
                          data={[
                            { value: 'badge', label: t('display.badge') },
                            { value: 'logo', label: t('display.logo_only') },
                          ]}
                        />
                        <Transition
                          mounted={modeAnim === 'in'}
                          transition={modeAnim === 'in' ? SLIDE_IN : SLIDE_OUT}
                          duration={280}
                          exitDuration={EXIT_MS}
                          timingFunction="cubic-bezier(0.22, 1, 0.36, 1)"
                        >
                          {(modeStyles) => (
                            <Stack key={shownMode} gap="sm" style={modeStyles}>
                              <Text size="xs" c="dimmed" px={4} lh={1.6}>
                                {shownMode === 'logo'
                                  ? t('display.desc_logo')
                                  : t('display.desc_badge')}
                              </Text>
                              {shownMode !== 'logo' && (
                                <SettingsCard>
                                  <Row label={t('display.show_text')}>
                                    <Switch
                                      checked={config.showText}
                                      onChange={(e) => set({ showText: e.currentTarget.checked })}
                                    />
                                  </Row>
                                  <Row label={t('display.text_title')}>
                                    <TextInput
                                      w={275}
                                      value={config.text ?? ''}
                                      onChange={(e) => set({ text: e.currentTarget.value })}
                                      placeholder="Nex"
                                    />
                                  </Row>
                                  <Row label={t('display.text_subtitle')}>
                                    <TextInput
                                      w={275}
                                      value={config.subText ?? ''}
                                      onChange={(e) => set({ subText: e.currentTarget.value })}
                                      placeholder="nexdev_watermark"
                                    />
                                  </Row>
                                  <Row
                                    label={t('display.show_logo')}
                                    hint={t('display.show_logo_hint')}
                                  >
                                    <Switch
                                      checked={config.showLogo}
                                      onChange={(e) => set({ showLogo: e.currentTarget.checked })}
                                    />
                                  </Row>
                                </SettingsCard>
                              )}
                            </Stack>
                          )}
                        </Transition>
                      </>
                    )}
                    {shownTab === 'logo' && (
                      <SettingsCard>
                        <Row label={t('logo.url')}>
                          <TextInput
                            w={275}
                            value={config.logoUrl ?? ''}
                            onChange={(e) => set({ logoUrl: e.currentTarget.value })}
                            placeholder="https://…"
                          />
                        </Row>
                        <Row label={t('logo.upload')} hint={t('logo.upload_hint')}>
                          <FileButton onChange={pickFile} accept="image/*" resetRef={resetFileRef}>
                            {(props) => (
                              <Button
                                {...props}
                                size="sm"
                                fz={15}
                                variant="default"
                                loading={upload.busy}
                                leftSection={<Upload size={16} strokeWidth={1.75} />}
                              >
                                {upload.busy ? t('logo.uploading') : t('logo.choose_file')}
                              </Button>
                            )}
                          </FileButton>
                        </Row>
                        {logoOnly && (
                          <Row label={t('logo.size')} hint={t('logo.size_hint')}>
                            <ValueSlider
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
                          <Text
                            py={10}
                            ta="right"
                            size="xs"
                            fw={upload.ok ? 500 : 600}
                            c={upload.ok ? 'dimmed' : 'white'}
                          >
                            {upload.message}
                          </Text>
                        ) : null}
                      </SettingsCard>
                    )}
                    {shownTab === 'style' && (
                      <>
                        <SettingsCard>
                          {!logoOnly && (
                            <Row label={t('style.scale')}>
                              <ValueSlider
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
                          <Row label={t('style.opacity')}>
                            <ValueSlider
                              value={config.opacity}
                              min={0.1}
                              max={1}
                              step={0.02}
                              onChange={(v) => set({ opacity: v })}
                              onDragStart={startPeek}
                              format={(v) => `${Math.round(v * 100)}%`}
                            />
                          </Row>
                          <Row label={t('style.radius')}>
                            <ValueSlider
                              value={config.rounded}
                              min={0}
                              max={48}
                              step={1}
                              onChange={(v) => set({ rounded: v })}
                              onDragStart={startPeek}
                              format={(v) => `${v}px`}
                            />
                          </Row>
                        </SettingsCard>
                        {!logoOnly && (
                          <SettingsCard>
                            <Row label={t('style.accent')} hint={t('style.accent_hint')}>
                              <ColorInput
                                w={188}
                                value={config.accent}
                                onChange={(v) => set({ accent: v })}
                                popoverProps={colorPopover}
                              />
                            </Row>
                            <Row label={t('style.accent2')}>
                              <ColorInput
                                w={188}
                                value={config.accent2}
                                onChange={(v) => set({ accent2: v })}
                                popoverProps={colorPopover}
                              />
                            </Row>
                          </SettingsCard>
                        )}
                      </>
                    )}
                    {shownTab === 'position' && (
                      <>
                        <SettingsCard>
                          <Row label={t('position.horizontal')}>
                            <ValueSlider
                              value={config.xPct}
                              min={1}
                              max={99}
                              step={0.5}
                              onChange={(v) => set({ xPct: v })}
                              onDragStart={startPeek}
                              format={(v) => `${Math.round(v)}%`}
                            />
                          </Row>
                          <Row label={t('position.vertical')}>
                            <ValueSlider
                              value={config.yPct}
                              min={1}
                              max={99}
                              step={0.5}
                              onChange={(v) => set({ yPct: v })}
                              onDragStart={startPeek}
                              format={(v) => `${Math.round(v)}%`}
                            />
                          </Row>
                        </SettingsCard>
                        <SettingsCard>
                          <Row label={t('position.move')} hint={t('position.move_hint')}>
                            <Button
                              size="sm"
                              fz={15}
                              variant="default"
                              onClick={onEnterDrag}
                              leftSection={<Move size={16} strokeWidth={1.75} />}
                            >
                              {t('position.drag_mode')}
                            </Button>
                          </Row>
                        </SettingsCard>
                      </>
                    )}
                  </Stack>
                )}
              </Transition>
            </ScrollArea>
            <Group
              justify="space-between"
              wrap="nowrap"
              gap="sm"
              px="lg"
              py={18}
              style={{ borderTop: BORDER }}
            >
              <Button
                variant="default"
                onClick={onReset}
                leftSection={<RotateCcw size={19} strokeWidth={1.75} />}
              >
                {t('footer.reset')}
              </Button>
              <Button onClick={onSave}>{t('footer.save')}</Button>
            </Group>
          </Flex>
        </Flex>
      </Paper>
    </Box>
  )
}
