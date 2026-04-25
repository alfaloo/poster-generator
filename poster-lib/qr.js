import QRCode from 'qrcode'
import sharp from 'sharp'

/**
 * Generates a QR code for `url` and composites it onto the skia-canvas context
 * at position (x, y) at size×size dimensions.
 * Foreground = palette.text, background = palette.background.
 */
export async function drawQR(ctx, url, { x, y, size, palette }) {
  const pngBuffer = await QRCode.toBuffer(url, {
    type: 'png',
    width: size,
    margin: 1,
    color: {
      dark: palette.text,
      light: palette.background,
    },
  })

  const { data, info } = await sharp(pngBuffer)
    .resize(size, size)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const imageData = new ImageData(new Uint8ClampedArray(data), info.width, info.height)
  ctx.putImageData(imageData, x, y)
}
