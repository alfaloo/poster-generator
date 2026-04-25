import { loadImage, compositeImage, drawTextBlock, drawQR } from '../poster-lib/index.js'

/** Hard-coded safe-area margin (120px at A4/300 DPI baseline). */
export const margin = 120

/**
 * Render an event poster onto the given canvas context.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} data - Validated content data
 * @param {object} helpers - poster-lib API plus { palette, layout }
 */
export async function render(ctx, data, helpers) {
  const { palette, layout } = helpers
  const { w, h } = layout.canvas

  // 1. Fill background
  ctx.fillStyle = palette.background
  ctx.fillRect(0, 0, w, h)

  // 2. Hero image — top 45% of canvas
  if (data.heroImage) {
    const heroSharp = loadImage(data.heroImage.src)
    const heroHeight = Math.round(h * 0.45)
    await compositeImage(ctx, heroSharp, { x: 0, y: 0, w, h: heroHeight, fit: 'cover' })
  }

  // 3. Horizontal colour band at 45% height, 8px tall
  const bandY = Math.round(h * 0.45)
  ctx.fillStyle = palette.primary
  ctx.fillRect(0, bandY, w, 8)

  // 4. Title text block — below the band
  let y = bandY + 8 + layout.scale(32)

  const titleResult = drawTextBlock(ctx, {
    text: data.title,
    font: { family: 'Inter', weight: 800, size: layout.scale(72) },
    colour: palette.text,
    box: { x: layout.margin, y, w: layout.safeArea.w },
    lineHeight: 1.15,
    maxLines: 3,
    fieldName: 'title',
  })
  y = titleResult.bottomY + layout.scale(20)

  // 5. Subtitle (if present)
  if (data.subtitle) {
    const subtitleResult = drawTextBlock(ctx, {
      text: data.subtitle,
      font: { family: 'Inter', weight: 500, size: layout.scale(48) },
      colour: palette.text,
      box: { x: layout.margin, y, w: layout.safeArea.w },
      lineHeight: 1.2,
      maxLines: 3,
      fieldName: 'subtitle',
    })
    y = subtitleResult.bottomY + layout.scale(24)
  }

  // 6. Date (if present)
  if (data.date) {
    const dateResult = drawTextBlock(ctx, {
      text: data.date,
      font: { family: 'Inter', weight: 600, size: layout.scale(36) },
      colour: palette.primary,
      box: { x: layout.margin, y, w: layout.safeArea.w },
      lineHeight: 1.2,
      maxLines: 2,
      fieldName: 'date',
    })
    y = dateResult.bottomY + layout.scale(8)
  }

  // Location (if present)
  if (data.location) {
    const locationResult = drawTextBlock(ctx, {
      text: data.location,
      font: { family: 'Inter', weight: 400, size: layout.scale(36) },
      colour: palette.text,
      box: { x: layout.margin, y, w: layout.safeArea.w },
      lineHeight: 1.2,
      maxLines: 2,
      fieldName: 'location',
    })
    y = locationResult.bottomY + layout.scale(24)
  }

  // 7. Paragraph1 (if present)
  if (data.paragraph1) {
    const paraResult = drawTextBlock(ctx, {
      text: data.paragraph1,
      font: { family: 'Inter', weight: 400, size: layout.scale(32) },
      colour: palette.text,
      box: { x: layout.margin, y, w: layout.safeArea.w },
      lineHeight: 1.5,
      maxLines: 10,
      fieldName: 'paragraph1',
    })
    y = paraResult.bottomY + layout.scale(24)
  }

  // 8. Contact details (if present)
  if (data.contactDetails) {
    const cd = data.contactDetails
    const contactFont = { family: 'Inter', weight: 400, size: layout.scale(28) }
    const fields = ['name', 'organisation', 'address', 'phone', 'email']
    for (const key of fields) {
      const value = cd[key]
      if (value) {
        const result = drawTextBlock(ctx, {
          text: value,
          font: contactFont,
          colour: palette.text,
          box: { x: layout.margin, y, w: layout.safeArea.w },
          lineHeight: 1.3,
          maxLines: 2,
          fieldName: `contactDetails.${key}`,
        })
        y = result.bottomY + layout.scale(6)
      }
    }
  }

  // 9. QR code in lower-right corner (if link present)
  if (data.link) {
    const qrSize = Math.round(layout.scale(200))
    await drawQR(ctx, data.link, {
      x: w - layout.margin - qrSize,
      y: h - layout.margin - qrSize,
      size: qrSize,
      palette,
    })
  }
}
