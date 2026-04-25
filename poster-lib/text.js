import { resolveFont } from './font.js'

/**
 * Measure a single line of text.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {string} font - CSS font string (e.g. '800 72px "Inter"')
 * @returns {{ width: number, height: number }}
 */
export function measureText(ctx, text, font) {
  ctx.font = font
  const metrics = ctx.measureText(text)
  const height =
    (metrics.actualBoundingBoxAscent || 0) +
    (metrics.actualBoundingBoxDescent || 0)
  return { width: metrics.width, height }
}

/**
 * Draw a wrapped text block onto the canvas context.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 * @param {string}  opts.text
 * @param {string|object} opts.font - CSS font string or resolveFont-compatible object
 * @param {string}  opts.colour
 * @param {{ x: number, y: number, w: number }} opts.box
 * @param {'left'|'center'|'centre'|'right'} [opts.align='left']
 * @param {number}  [opts.lineHeight=1.2] - multiplier of font size
 * @param {number}  [opts.maxLines]       - optional maximum line count
 * @param {string}  [opts.fieldName]      - field name for overflow error messages
 * @returns {{ linesDrawn: number, bottomY: number }}
 */
export function drawTextBlock(ctx, {
  text,
  font,
  colour,
  box,
  align = 'left',
  lineHeight = 1.2,
  maxLines,
  fieldName,
}) {
  // Resolve font to CSS string
  const fontStr = typeof font === 'string' ? font : resolveFont(font)

  // Derive pixel size for line height calculation
  let fontSize
  if (typeof font === 'object' && font.size != null) {
    fontSize = font.size
  } else {
    const match = fontStr.match(/(\d+(?:\.\d+)?)px/)
    fontSize = match ? parseFloat(match[1]) : 16
  }

  const lineHeightPx = fontSize * lineHeight

  // Word-wrap: split on whitespace, preserve non-breaking segments
  const words = String(text).split(/\s+/).filter(Boolean)
  const lines = []
  let currentLine = ''

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word
    const { width } = measureText(ctx, candidate, fontStr)

    if (width > box.w && currentLine !== '') {
      lines.push(currentLine)
      currentLine = word
    } else {
      currentLine = candidate
    }
  }
  if (currentLine) lines.push(currentLine)

  // Overflow check
  if (maxLines !== undefined && lines.length > maxLines) {
    process.stderr.write(
      `Warning: field "${fieldName}" produced ${lines.length} lines but maxLines is ${maxLines}\n`
    )
    throw new Error(
      `Text overflow in field "${fieldName}": ${lines.length} lines produced, maximum is ${maxLines}`
    )
  }

  // Draw each line
  ctx.font = fontStr
  ctx.fillStyle = colour
  ctx.textBaseline = 'top'

  let y = box.y
  for (const line of lines) {
    let x = box.x
    if (align === 'center' || align === 'centre') {
      const { width } = measureText(ctx, line, fontStr)
      x = box.x + (box.w - width) / 2
    } else if (align === 'right') {
      const { width } = measureText(ctx, line, fontStr)
      x = box.x + box.w - width
    }
    ctx.fillText(line, x, y)
    y += lineHeightPx
  }

  const bottomY = box.y + lines.length * lineHeightPx
  return { linesDrawn: lines.length, bottomY }
}
