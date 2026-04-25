import { jest } from '@jest/globals'

// Mock skia-canvas to avoid native binding dependency
jest.unstable_mockModule('skia-canvas', () => ({
  Canvas: class MockCanvas {
    constructor(w, h) {
      this.width = w
      this.height = h
    }
    getContext() {
      return {}
    }
  },
}))

// Dynamic import must come after mock setup
const { createCanvas } = await import('../poster-lib/canvas.js')

describe('createCanvas — named dimensions (portrait)', () => {
  test('A4 portrait returns { w: 2480, h: 3508 }', () => {
    const { w, h } = createCanvas('A4', 'portrait')
    expect(w).toBe(2480)
    expect(h).toBe(3508)
  })

  test('A3 portrait returns { w: 3508, h: 4961 }', () => {
    const { w, h } = createCanvas('A3', 'portrait')
    expect(w).toBe(3508)
    expect(h).toBe(4961)
  })

  test('A5 portrait returns { w: 1748, h: 2480 }', () => {
    const { w, h } = createCanvas('A5', 'portrait')
    expect(w).toBe(1748)
    expect(h).toBe(2480)
  })

  test('1:1 portrait returns { w: 2000, h: 2000 }', () => {
    const { w, h } = createCanvas('1:1', 'portrait')
    expect(w).toBe(2000)
    expect(h).toBe(2000)
  })
})

describe('createCanvas — named dimensions (landscape)', () => {
  test('A4 landscape returns { w: 3508, h: 2480 }', () => {
    const { w, h } = createCanvas('A4', 'landscape')
    expect(w).toBe(3508)
    expect(h).toBe(2480)
  })
})

describe('createCanvas — exact pixel passthrough', () => {
  test('object { width: 800, height: 600 } returns { w: 800, h: 600 }', () => {
    const { w, h } = createCanvas({ width: 800, height: 600 }, 'portrait')
    expect(w).toBe(800)
    expect(h).toBe(600)
  })
})

describe('createCanvas — return shape', () => {
  test('returns canvas, ctx, w, and h properties', () => {
    const result = createCanvas('A4', 'portrait')
    expect(result).toHaveProperty('canvas')
    expect(result).toHaveProperty('ctx')
    expect(result).toHaveProperty('w')
    expect(result).toHaveProperty('h')
  })
})
