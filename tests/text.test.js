import { jest } from '@jest/globals'

// Mock font.js to avoid skia-canvas native binding dependency
jest.unstable_mockModule('../poster-lib/font.js', () => ({
  resolveFont: ({ family = 'Inter', weight = 400, size = 16, style = '' } = {}) =>
    `${weight} ${size}px "${family}"`,
  registerFonts: jest.fn(),
}))

// Dynamic import must come after mock setup
const { drawTextBlock, measureText } = await import('../poster-lib/text.js')

// Helper: build a minimal canvas context mock.
// measureText returns width = text.length * charWidth so line lengths are predictable.
function makeMockCtx(charWidth = 10) {
  return {
    font: '',
    fillStyle: '',
    textBaseline: '',
    measureText: jest.fn((text) => ({
      width: text.length * charWidth,
      actualBoundingBoxAscent: 12,
      actualBoundingBoxDescent: 4,
    })),
    fillText: jest.fn(),
  }
}

// ─── measureText ─────────────────────────────────────────────────────────────

describe('measureText', () => {
  test('returns { width, height } for a given string and font', () => {
    const ctx = makeMockCtx(10)
    const result = measureText(ctx, 'hello', '400 16px "Inter"')

    expect(ctx.font).toBe('400 16px "Inter"')
    expect(result).toHaveProperty('width', 50)   // 5 chars × 10
    expect(result).toHaveProperty('height', 16)  // ascent 12 + descent 4
  })

  test('sets ctx.font before measuring', () => {
    const ctx = makeMockCtx(8)
    measureText(ctx, 'test', '700 24px "Inter"')
    expect(ctx.font).toBe('700 24px "Inter"')
  })

  test('passes the exact text string to ctx.measureText', () => {
    const ctx = makeMockCtx(10)
    measureText(ctx, 'hello world', '400 16px "Inter"')
    expect(ctx.measureText).toHaveBeenCalledWith('hello world')
  })
})

// ─── drawTextBlock — word wrapping ───────────────────────────────────────────

describe('drawTextBlock — word-by-word wrapping', () => {
  // charWidth=10, box.w=50 → max 5 chars per line before overflow
  // "hello world foo bar" → 4 lines: ["hello","world","foo","bar"]
  test('wraps text so no line drawn exceeds box.w', () => {
    const ctx = makeMockCtx(10)
    const box = { x: 0, y: 0, w: 50 }
    const font = '400 16px "Inter"'

    drawTextBlock(ctx, { text: 'hello world foo bar', font, colour: '#000', box })

    // Each fillText call should draw a string whose width does not exceed box.w
    for (const call of ctx.fillText.mock.calls) {
      const lineText = call[0]
      const lineWidth = lineText.length * 10
      expect(lineWidth).toBeLessThanOrEqual(50)
    }
    expect(ctx.fillText).toHaveBeenCalledTimes(4)
  })

  test('returns { linesDrawn, bottomY } on success', () => {
    const ctx = makeMockCtx(10)
    const box = { x: 0, y: 100, w: 50 }
    const font = '400 16px "Inter"'

    const result = drawTextBlock(ctx, { text: 'hello world', font, colour: '#000', box })

    expect(result).toHaveProperty('linesDrawn', 2)
    expect(result).toHaveProperty('bottomY')
    expect(typeof result.bottomY).toBe('number')
    expect(result.bottomY).toBeGreaterThan(100)
  })

  test('single word that fits on one line is not split', () => {
    const ctx = makeMockCtx(10)
    const box = { x: 0, y: 0, w: 200 }
    const font = '400 16px "Inter"'

    const { linesDrawn } = drawTextBlock(ctx, { text: 'hello', font, colour: '#000', box })
    expect(linesDrawn).toBe(1)
    expect(ctx.fillText).toHaveBeenCalledWith('hello', expect.any(Number), expect.any(Number))
  })

  test('draws lines at increasing y positions', () => {
    const ctx = makeMockCtx(10)
    const box = { x: 0, y: 0, w: 50 }
    const font = '400 16px "Inter"'

    drawTextBlock(ctx, { text: 'hello world foo', font, colour: '#000', box })

    const yPositions = ctx.fillText.mock.calls.map((c) => c[2])
    for (let i = 1; i < yPositions.length; i++) {
      expect(yPositions[i]).toBeGreaterThan(yPositions[i - 1])
    }
  })
})

// ─── drawTextBlock — no maxLines ──────────────────────────────────────────────

describe('drawTextBlock — no maxLines', () => {
  test('draws all lines without error when maxLines is not provided', () => {
    const ctx = makeMockCtx(10)
    // 10 words → 10 lines at box.w=50
    const text = 'one two three four five six seven eight nine ten'
    const box = { x: 0, y: 0, w: 50 }
    const font = '400 16px "Inter"'

    expect(() => {
      drawTextBlock(ctx, { text, font, colour: '#000', box })
    }).not.toThrow()

    // All lines must have been drawn regardless of count
    expect(ctx.fillText.mock.calls.length).toBeGreaterThanOrEqual(5)
  })

  test('does not write anything to stderr when maxLines is absent', () => {
    const ctx = makeMockCtx(10)
    const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true)

    try {
      drawTextBlock(ctx, {
        text: 'word1 word2 word3 word4 word5',
        font: '400 16px "Inter"',
        colour: '#000',
        box: { x: 0, y: 0, w: 50 },
      })
    } finally {
      stderrSpy.mockRestore()
    }

    expect(stderrSpy).not.toHaveBeenCalled()
  })
})

// ─── drawTextBlock — maxLines overflow ───────────────────────────────────────

describe('drawTextBlock — maxLines overflow', () => {
  test('throws an Error when text exceeds maxLines', () => {
    const ctx = makeMockCtx(10)
    // 5 words → 5 lines at box.w=50, but maxLines=2
    const box = { x: 0, y: 0, w: 50 }

    expect(() => {
      drawTextBlock(ctx, {
        text: 'one two three four five',
        font: '400 16px "Inter"',
        colour: '#000',
        box,
        maxLines: 2,
        fieldName: 'paragraph1',
      })
    }).toThrow(Error)
  })

  test('stderr warning includes the fieldName when maxLines is exceeded', () => {
    const ctx = makeMockCtx(10)
    const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true)

    try {
      drawTextBlock(ctx, {
        text: 'one two three four five',
        font: '400 16px "Inter"',
        colour: '#000',
        box: { x: 0, y: 0, w: 50 },
        maxLines: 2,
        fieldName: 'paragraph1',
      })
    } catch {
      // expected
    }

    // Capture output before restoring (mockRestore clears call data)
    const writtenOutput = stderrSpy.mock.calls.map((c) => c[0]).join('')
    stderrSpy.mockRestore()

    expect(writtenOutput).toBeTruthy()
    expect(writtenOutput).toContain('paragraph1')
  })

  test('no fillText calls are made when overflow causes a throw', () => {
    const ctx = makeMockCtx(10)
    jest.spyOn(process.stderr, 'write').mockImplementation(() => true)

    try {
      drawTextBlock(ctx, {
        text: 'one two three four five',
        font: '400 16px "Inter"',
        colour: '#000',
        box: { x: 0, y: 0, w: 50 },
        maxLines: 2,
        fieldName: 'title',
      })
    } catch {
      // expected
    } finally {
      jest.restoreAllMocks()
    }

    expect(ctx.fillText).not.toHaveBeenCalled()
  })

  test('does not throw when text fits within maxLines', () => {
    const ctx = makeMockCtx(10)
    const box = { x: 0, y: 0, w: 200 }

    expect(() => {
      drawTextBlock(ctx, {
        text: 'short text',
        font: '400 16px "Inter"',
        colour: '#000',
        box,
        maxLines: 5,
        fieldName: 'title',
      })
    }).not.toThrow()
  })
})
