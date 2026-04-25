import { formatHex, parse, oklch, interpolate, wcagContrast, clampRgb } from 'culori'
import { palettes } from '../palettes/index.js'

const HEX_RE = /^#[0-9a-fA-F]{6}$/

export function resolvePalette(colourPalette) {
  if (typeof colourPalette === 'string') {
    const palette = palettes[colourPalette]
    if (!palette) throw new Error(`Unknown palette: "${colourPalette}"`)
    return palette
  }
  const required = ['primary', 'secondary', 'accent', 'background', 'text']
  for (const key of required) {
    if (!colourPalette[key] || !HEX_RE.test(colourPalette[key])) {
      throw new Error(`Invalid palette: field "${key}" must be a 6-digit hex colour`)
    }
  }
  return colourPalette
}

export function darken(hex, amount) {
  const color = oklch(parse(hex))
  color.l = Math.max(0, color.l - amount)
  return formatHex(clampRgb(color))
}

export function lighten(hex, amount) {
  const color = oklch(parse(hex))
  color.l = Math.min(1, color.l + amount)
  return formatHex(clampRgb(color))
}

export function mix(hex1, hex2, t) {
  const fn = interpolate([hex1, hex2], 'oklab')
  return formatHex(fn(t))
}

export function contrast(fg, bg) {
  const ratio = wcagContrast(fg, bg)
  if (ratio < 4.5) {
    console.warn(
      `Contrast warning: ${fg} on ${bg} has ratio ${ratio.toFixed(2)} (WCAG AA requires 4.5)`
    )
  }
  return ratio
}
