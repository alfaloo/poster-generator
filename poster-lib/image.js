import sharp from 'sharp'
import path from 'path'
import { fileURLToPath } from 'url'
import { ImageData } from 'skia-canvas'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ASSETS_DIR = path.resolve(__dirname, '..', 'assets')

/**
 * Loads an image from assets/, normalises to sRGB, and strips EXIF orientation.
 * Returns a sharp instance for further processing.
 */
export function loadImage(relativePath) {
  const fullPath = path.resolve(ASSETS_DIR, relativePath)
  return sharp(fullPath)
    .rotate()           // auto-rotate per EXIF orientation, then strip the tag
    .toColorspace('srgb')
}

/**
 * Resizes/crops a sharp instance to fit w×h, converts to raw RGBA,
 * and draws it onto the skia-canvas context at (x, y).
 */
export async function compositeImage(ctx, sharpInstance, { x, y, w, h, fit = 'cover' }) {
  const { data, info } = await sharpInstance
    .clone()
    .resize(w, h, { fit })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const imageData = new ImageData(new Uint8ClampedArray(data), info.width, info.height)
  ctx.putImageData(imageData, x, y)
}
