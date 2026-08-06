import { Children, Fragment, isValidElement } from 'react'
import { Divider, Group, Paper, Slider, Stack, Text } from '@mantine/core'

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
      <Text size="xs" fw={500} ta="right" w={60} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {format ? format(value) : value}
      </Text>
    </Group>
  )
}
