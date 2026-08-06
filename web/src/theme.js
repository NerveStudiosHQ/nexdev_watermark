import {
  createTheme,
  rem,
  Button,
  ColorInput,
  NavLink,
  Paper,
  ScrollArea,
  SegmentedControl,
  Slider,
  Switch,
  Text,
  TextInput,
} from '@mantine/core'

const DARK = [
  '#C1C2C5',
  '#A6A7AB',
  '#909296',
  '#5C5F66',
  '#2C2E33',
  '#25262B',
  '#1E1F23',
  '#1A1B1E',
  '#141517',
  '#101113',
]

const NEX = Array.from({ length: 10 }, () => '#FFFFFF')

export const FONT_STACK = 'Montserrat, system-ui, -apple-system, sans-serif'

export const CONTROL_HEIGHT = 45

export const theme = createTheme({
  fontFamily: FONT_STACK,
  fontFamilyMonospace: FONT_STACK,
  headings: { fontFamily: FONT_STACK, fontWeight: '600' },

  fontSizes: {
    xs: rem(14),
    sm: rem(16),
    md: rem(18),
    lg: rem(20),
    xl: rem(23),
  },
  lineHeights: {
    xs: '1.4',
    sm: '1.45',
    md: '1.5',
    lg: '1.45',
    xl: '1.45',
  },
  spacing: {
    xs: rem(12),
    sm: rem(15),
    md: rem(20),
    lg: rem(25),
    xl: rem(40),
  },
  radius: {
    xs: rem(3),
    sm: rem(5),
    md: rem(10),
    lg: rem(20),
    xl: rem(40),
  },

  shadows: {
    xs: 'none',
    sm: 'none',
    md: 'none',
    lg: 'none',
    xl: 'none',
  },

  colors: { dark: DARK, nex: NEX },
  primaryColor: 'nex',
  primaryShade: 6,
  autoContrast: true,

  defaultRadius: 'md',
  focusRing: 'never',
  cursorType: 'pointer',

  components: {
    Paper: Paper.extend({
      defaultProps: { bg: 'dark.6', radius: 'md' },
    }),

    Text: Text.extend({
      defaultProps: { size: 'sm' },
    }),

    Button: Button.extend({
      defaultProps: { radius: 'md' },
      styles: {
        root: { fontWeight: 600, letterSpacing: '0.005em', height: CONTROL_HEIGHT },
      },
    }),

    NavLink: NavLink.extend({
      styles: {
        root: {
          borderRadius: 'var(--mantine-radius-md)',
          '--nl-bg': 'var(--mantine-color-dark-5)',
          '--nl-hover': 'var(--mantine-color-dark-5)',
        },
        label: { fontWeight: 500 },
      },
    }),

    SegmentedControl: SegmentedControl.extend({
      defaultProps: { color: 'dark.4', radius: 'md', fullWidth: true },
      styles: {
        root: { height: CONTROL_HEIGHT },
        label: {
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 0,
          paddingBottom: 0,
        },
      },
    }),

    Switch: Switch.extend({
      defaultProps: { size: 'lg', color: 'nex', withThumbIndicator: false },
    }),

    Slider: Slider.extend({
      defaultProps: { size: 'md', color: 'nex', thumbSize: 20, label: null },
      styles: {
        thumb: { borderWidth: 4, borderColor: 'var(--mantine-color-dark-7)' },
      },
    }),

    TextInput: TextInput.extend({
      defaultProps: { size: 'md' },
      styles: { input: { height: CONTROL_HEIGHT, minHeight: CONTROL_HEIGHT } },
    }),

    ColorInput: ColorInput.extend({
      defaultProps: { size: 'md', format: 'hex', withEyeDropper: false },
      styles: { input: { height: CONTROL_HEIGHT, minHeight: CONTROL_HEIGHT } },
    }),

    ScrollArea: ScrollArea.extend({
      defaultProps: { scrollbarSize: 8, type: 'auto' },
    }),
  },
})
