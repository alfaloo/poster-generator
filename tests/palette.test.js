import { resolvePalette, darken, lighten, mix, contrast } from '../poster-lib/palette.js'
import { palettes } from '../palettes/index.js'
import { oklch, parse, formatHex } from 'culori'

const NAMED_PALETTES = ['midnight', 'terracotta', 'neon', 'coral', 'sage', 'monochrome']

describe('resolvePalette — named palettes', () => {
  test.each(NAMED_PALETTES)('returns correct five-colour object for %s', (name) => {
    const result = resolvePalette(name)
    expect(result).toEqual(palettes[name])
    expect(Object.keys(result)).toEqual(
      expect.arrayContaining(['primary', 'secondary', 'accent', 'background', 'text'])
    )
  })
})

describe('resolvePalette — custom palette', () => {
  test('accepts a valid custom five-hex-code object and returns it unchanged', () => {
    const custom = {
      primary:    '#FF0000',
      secondary:  '#00FF00',
      accent:     '#0000FF',
      background: '#FFFFFF',
      text:       '#000000',
    }
    expect(resolvePalette(custom)).toEqual(custom)
  })
})

describe('WCAG contrast — text on background', () => {
  test.each(NAMED_PALETTES)(
    'contrast ratio for %s is >= 4.5',
    (name) => {
      const palette = palettes[name]
      const ratio = contrast(palette.text, palette.background)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    }
  )
})

describe('darken', () => {
  test('returns a hex string that is darker than the input', () => {
    const input = '#888888'
    const result = darken(input, 0.1)
    expect(result).toMatch(/^#[0-9a-fA-F]{6}$/)
    const inputL = oklch(parse(input)).l
    const resultL = oklch(parse(result)).l
    expect(resultL).toBeLessThan(inputL)
  })
})

describe('lighten', () => {
  test('returns a hex string that is lighter than the input', () => {
    const input = '#888888'
    const result = lighten(input, 0.1)
    expect(result).toMatch(/^#[0-9a-fA-F]{6}$/)
    const inputL = oklch(parse(input)).l
    const resultL = oklch(parse(result)).l
    expect(resultL).toBeGreaterThan(inputL)
  })
})

describe('mix', () => {
  test('at t=0 returns approximately the first colour', () => {
    const c1 = '#ff0000'
    const c2 = '#0000ff'
    const result = mix(c1, c2, 0)
    expect(result).toBe(formatHex(parse(c1)))
  })

  test('at t=1 returns approximately the second colour', () => {
    const c1 = '#ff0000'
    const c2 = '#0000ff'
    const result = mix(c1, c2, 1)
    expect(result).toBe(formatHex(parse(c2)))
  })
})
