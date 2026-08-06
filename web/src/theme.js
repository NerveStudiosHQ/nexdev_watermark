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

// Overrides Mantine 9's default dark palette. The surface steps are kept
// deliberately tight so the panel reads as one continuous dark sheet rather
// than a stack of lighter grey boxes — separation comes from hairline borders,
// not from lifting each layer. Nothing sits above #2C2E33, so no element ever
// reads as light grey.
//   dark.7 #1A1B1E  the whole chrome: header, sidebar, content, footer
//   dark.6 #1E1F23  cards, inputs, default buttons — barely lifted off dark.7
//   dark.5 #25262B  dividers, hover, active nav
//   dark.4 #2C2E33  borders and the segmented indicator — the lightest surface
//   dark.8 #141517  recessed wells (segmented control track)
//   dark.0 #C1C2C5  text · dark.2 #909296 dimmed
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

// The panel is strictly black and white, so the primary color is white at every
// shade. `autoContrast` then flips text on filled surfaces to black, which is
// what the filled Button and the checked Switch need.
const NEX = Array.from({ length: 10 }, () => '#FFFFFF')

export const FONT_STACK = 'Montserrat, system-ui, -apple-system, sans-serif'

export const theme = createTheme({
  fontFamily: FONT_STACK,
  fontFamilyMonospace: FONT_STACK,
  headings: { fontFamily: FONT_STACK, fontWeight: '600' },

  // Two adjustments are baked into this scale:
  //  1. Montserrat has a tall x-height and wide letterforms, so it reads about
  //     one step larger than a neutral UI sans at the same pixel size.
  //  2. The editor is sized up ~25% at its real layout size rather than with a
  //     `zoom` multiplier, so nothing depends on CEF 103's legacy zoom.
  //   xs 14  hints, slider readouts, subtitle
  //   sm 16  row labels, nav, inputs, segmented control, buttons
  //   md 18  body default
  //   lg 20  panel title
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
  // Spacing and radius scale with the type so the whole panel stays in ratio.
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

  // Flat by design — every surface is defined by a hairline border, never by a
  // drop shadow. Zeroing the whole scale also catches the shadows Mantine
  // applies internally (Popover dropdown, Slider thumb while dragging), which a
  // per-component `shadow` prop would not reach.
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

  defaultRadius: 'md', // 10px — the control radius, scaled with everything else
  // NUI is mouse-only; focus rings would flash on every click in CEF.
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
      styles: { root: { fontWeight: 600, letterSpacing: '0.005em' } },
    }),

    NavLink: NavLink.extend({
      styles: {
        root: {
          borderRadius: 'var(--mantine-radius-md)',
          // Mantine's default active tint is rgba(white, .1), which washes out
          // against the dark.8 sidebar. dark.5 is the panel's own hover grey.
          '--nl-bg': 'var(--mantine-color-dark-5)',
          '--nl-hover': 'var(--mantine-color-dark-5)',
        },
        label: { fontWeight: 500 },
      },
    }),

    SegmentedControl: SegmentedControl.extend({
      // dark.4 indicator on the dark.8 track, matching the old pill.
      defaultProps: { color: 'dark.4', radius: 'md', fullWidth: true },
    }),

    Switch: Switch.extend({
      // No thumb indicator: the thumb is a solid dot in this design.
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
    }),

    ColorInput: ColorInput.extend({
      // CEF has no EyeDropper API, so the eye dropper button is always dead.
      defaultProps: { size: 'md', format: 'hex', withEyeDropper: false },
    }),

    ScrollArea: ScrollArea.extend({
      defaultProps: { scrollbarSize: 8, type: 'auto' },
    }),
  },
})
