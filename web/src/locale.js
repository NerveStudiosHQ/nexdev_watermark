// UI strings with English defaults. The game client ships the localized `ui`
// subtree of locales/<Config.Locale>.json together with nexdev_watermark:openPanel; any key
// missing from a translation falls back to these values so the editor never
// renders an empty label (and the browser preview works without the game).

export const UI_DEFAULTS = {
  title: 'Watermark Editor',
  subtitle: 'Customize your server’s watermark and where it sits',
  tabs: {
    general: 'General',
    display: 'Display',
    logo: 'Logo',
    style: 'Style',
    position: 'Position',
  },
  general: {
    enabled: 'Enabled',
    enabled_hint: 'Show the watermark for everyone',
    blink: 'Blink',
    blink_hint: 'Slow pulse to draw less attention',
    dm_hide: 'Hide on direct messages',
    dm_hide_hint: 'Announcements hide automatically',
  },
  display: {
    badge: 'Logo with text',
    logo_only: 'Logo only',
    desc_badge: 'Shows the badge card with your logo or monogram next to the text.',
    desc_logo: 'Only the logo image is shown, at the size set in the Logo tab.',
    show_text: 'Show text',
    text_title: 'Title',
    text_subtitle: 'Subtitle',
    show_logo: 'Show logo',
    show_logo_hint: 'Use an image instead of the monogram',
  },
  logo: {
    url: 'Logo URL',
    upload: 'Upload image',
    upload_hint: 'Hosted via FiveManage',
    choose_file: 'Choose file',
    uploading: 'Uploading…',
    size: 'Logo size',
    size_hint: 'Height in pixels, width keeps the aspect ratio',
    uploaded: 'Uploaded — remember to save',
    upload_failed: 'Upload failed',
  },
  style: {
    scale: 'Scale',
    opacity: 'Opacity',
    radius: 'Corner radius',
    accent: 'Accent',
    accent_hint: 'Drives the tile, glow and panel details',
    accent2: 'Second accent',
  },
  position: {
    horizontal: 'Horizontal',
    vertical: 'Vertical',
    move: 'Move on screen',
    move_hint: 'Drag the watermark anywhere with your mouse',
    drag_mode: 'Drag mode',
  },
  footer: {
    reset: 'Reset defaults',
    save: 'Save changes',
  },
  toolbar: {
    text: 'Drag the watermark to reposition',
    resize: 'Scroll to resize',
    cancel: 'Cancel',
    save: 'Save position',
  },
}

function lookup(obj, path) {
  return path.split('.').reduce((node, key) => (node && typeof node === 'object' ? node[key] : undefined), obj)
}

/** Returns t(key): localized string, falling back to English, then the key. */
export function createT(overrides) {
  return (key) => {
    const o = overrides ? lookup(overrides, key) : undefined
    if (typeof o === 'string' && o !== '') return o
    const d = lookup(UI_DEFAULTS, key)
    return typeof d === 'string' ? d : key
  }
}
