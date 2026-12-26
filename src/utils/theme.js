const WHITE = [255, 255, 255]
const INK = [28, 25, 23]
const DEFAULT_PRIMARY = '#1F5F4A'
const DEFAULT_SECONDARY = '#E8F1EC'

export function parseHex(value) {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(String(value ?? '').trim())
  if (!match) return null
  const hex = match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1]
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`
const mix = (a, b, amount) => a.map((c, i) => c + (b[i] - c) * amount)

function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** Moves `color` toward black or white until it is readable on `background`. */
function readableOn(color, background, target = 4.5) {
  const pole = contrast(WHITE, background) > contrast(INK, background) ? WHITE : [0, 0, 0]
  let result = color
  for (let step = 1; contrast(result, background) < target && step <= 20; step += 1) {
    result = mix(color, pole, step / 20)
  }
  return result
}

/**
 * Builds the CSS variables for one restaurant from its two brand colours.
 * A near-black secondary colour (for example black and gold) switches to a dark menu.
 * Text colours are always adjusted to stay readable, whatever colours the sheet contains.
 */
export function buildTheme(primaryColor, secondaryColor) {
  const primary = parseHex(primaryColor) || parseHex(DEFAULT_PRIMARY)
  const secondary = parseHex(secondaryColor) || parseHex(DEFAULT_SECONDARY)
  const dark = luminance(secondary) < 0.03

  const page = dark ? secondary : mix(secondary, WHITE, luminance(secondary) > 0.6 ? 0.72 : 0.95)
  const surface = dark ? mix(secondary, WHITE, 0.07) : WHITE
  const soft = dark
    ? mix(surface, primary, 0.16)
    : luminance(secondary) > 0.6
      ? secondary
      : mix(secondary, WHITE, 0.82)
  const text = dark ? [245, 242, 236] : INK
  const hardest = dark ? surface : page

  const vars = {
    page,
    surface,
    soft,
    text,
    muted: readableOn(mix(text, surface, 0.38), hardest),
    line: mix(surface, text, 0.12),
    primary,
    'on-primary': contrast(WHITE, primary) >= 4.5 || contrast(WHITE, primary) > contrast(INK, primary) ? WHITE : INK,
    accent: readableOn(primary, hardest),
    'on-soft': readableOn(primary, soft),
  }
  const style = { colorScheme: dark ? 'dark' : 'light' }
  for (const [name, rgb] of Object.entries(vars)) style[`--menu-${name}`] = toHex(rgb)
  return style
}
