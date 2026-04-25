import { FontLibrary } from 'skia-canvas'
import fs from 'fs'
import path from 'path'

export function registerFonts(fontDir) {
  const files = fs.readdirSync(fontDir)
  for (const file of files) {
    const ext = path.extname(file).toLowerCase()
    if (ext !== '.ttf' && ext !== '.otf') continue
    const basename = path.basename(file, ext)
    const family = basename.split(/[_\s-]/)[0]
    FontLibrary.use(family, [path.join(fontDir, file)])
  }
}

export function resolveFont({ family, weight, size, style }) {
  const parts = []
  if (style && style !== 'normal') parts.push(style)
  if (weight) parts.push(String(weight))
  parts.push(`${size}px`)
  parts.push(`"${family}"`)
  return parts.join(' ')
}
