import { Children, Fragment, isValidElement } from 'react'
import { Divider, Group, Paper, Slider, Stack, Text } from '@mantine/core'

// Small building blocks composed from Mantine primitives. Icons come from
// lucide-react and are imported per-icon where they are used, so only the
// handful this panel needs ends up in the bundle.

/** Paper surface holding a group of rows, separated by Mantine Dividers. */
export function SettingsCard({ children, ...props }) {
  const rows = Children.toArray(children).filter(isValidElement)
  return (
    <Paper withBorder px="md" {...props}>
      {rows.map((row, i) => (
        <Fragment key={row.key ?? i}>
          {i > 0 && <Divider color="dark.5" />}
          {row}
        </Fragment>
      ))}
    </Paper>
  )
}

/** Label + description on the left, control on the right. */
export function Row({ label, hint, children }) {
  return (
    <Group justify="space-between" wrap="nowrap" gap="md" py={11} mih={62}>
      <Stack gap={4} miw={0}>
        <Text fw={500} lh={1.25}>
          {label}
        </Text>
        {hint ? (
          <Text size="xs" c="dimmed" lh={1.35}>
            {hint}
          </Text>
        ) : null}
      </Stack>
      <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
        {children}
      </Group>
    </Group>
  )
}

/** Mantine Slider with the formatted value pinned to its right. */
export function ValueSlider({ value, min, max, step, onChange, format, onDragStart }) {
  return (
    <Group gap="sm" wrap="nowrap">
      <Slider
        w={245}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={onChange}
        onMouseDown={onDragStart}
      />
      {/* Fixed width + tabular figures so the track never shifts as digits change */}
      <Text size="xs" fw={500} ta="right" w={60} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {format ? format(value) : value}
      </Text>
    </Group>
  )
}
