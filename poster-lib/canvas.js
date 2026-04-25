import { Canvas } from 'skia-canvas'

const DIMENSIONS = {
  'A3':  { w: 3508, h: 4961 },
  'A4':  { w: 2480, h: 3508 },
  'A5':  { w: 1748, h: 2480 },
  '16:9': { w: 1080, h: 1920 },
  '4:3': { w: 1080, h: 1440 },
  '1:1': { w: 2000, h: 2000 },
  '9:16': { w: 1080, h: 1920 },
}

export function createCanvas(dimensions, orientation) {
  let w, h

  if (typeof dimensions === 'object' && dimensions !== null) {
    w = dimensions.width
    h = dimensions.height
  } else {
    const size = DIMENSIONS[dimensions]
    if (!size) {
      throw new Error(`Unknown dimensions: ${dimensions}`)
    }
    w = size.w
    h = size.h
    if (orientation === 'landscape' && w !== h) {
      ;[w, h] = [h, w]
    }
  }

  const canvas = new Canvas(w, h)
  const ctx = canvas.getContext('2d')
  return { canvas, ctx, w, h }
}
