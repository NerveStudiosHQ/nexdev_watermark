import { Box, Button, Group, Paper, Stack, Text } from '@mantine/core'
import { createT } from '../locale.js'
import { useUiScale } from '../hooks.js'

// Floating toolbar shown while an admin is dragging the watermark.
// While the watermark is actively being dragged it fades out of the way.
// The outer wrapper owns centering and the entrance/exit fade handed down by
// App's Transition; the zoom layer owns resolution scaling (zoom, not a
// transform, keeps text crisp).
export default function DragToolbar({ t = createT(null), onSave, onCancel, dimmed, style }) {
  const uiScale = useUiScale()
  return (
    <Box
      style={{
        position: 'absolute',
        left: '50%',
        top: `${Math.round(24 * uiScale)}px`,
        transform: 'translateX(-50%)',
        zIndex: 60,
        ...style,
      }}
    >
      <Box style={{ zoom: uiScale !== 1 ? uiScale : undefined }}>
        <Paper
          withBorder
          radius={13}
          bg="dark.7"
          px="md"
          py="xs"
          style={{
            pointerEvents: 'auto',
            opacity: dimmed ? 0.15 : 1,
            transition: 'opacity 200ms ease',
          }}
        >
          <Group gap="lg" wrap="nowrap">
            <Stack gap={3} pl={5}>
              <Group gap={11} wrap="nowrap">
                <Box
                  className="nexdev-blink"
                  w={9}
                  h={9}
                  bg="white"
                  style={{ borderRadius: '50%', flexShrink: 0 }}
                />
                <Text fw={500} lh={1.25} style={{ whiteSpace: 'nowrap' }}>
                  {t('toolbar.text')}
                </Text>
              </Group>
              <Text size="xs" c="dimmed" lh={1.3} pl={20} style={{ whiteSpace: 'nowrap' }}>
                {t('toolbar.resize')}
              </Text>
            </Stack>
            <Group gap={12} wrap="nowrap">
              <Button size="sm" fz={15} variant="default" onClick={onCancel}>
                {t('toolbar.cancel')}
              </Button>
              <Button size="sm" fz={15} onClick={onSave}>
                {t('toolbar.save')}
              </Button>
            </Group>
          </Group>
        </Paper>
      </Box>
    </Box>
  )
}
