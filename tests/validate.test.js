import { jest } from '@jest/globals'

const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => {})
const mockStderr = jest.spyOn(process.stderr, 'write').mockImplementation(() => {})

const { validate } = await import('../poster-lib/validate.js')
const { EventPosterSchema } = await import('../schemas/event-poster.schema.js')

beforeEach(() => {
  mockExit.mockClear()
  mockStderr.mockClear()
})

afterAll(() => {
  mockExit.mockRestore()
  mockStderr.mockRestore()
})

describe('validate — success cases', () => {
  test('valid object returns parsed data with Zod defaults applied (dimensions defaults to A4)', () => {
    const data = {
      title: 'Test Event',
      colourPalette: 'midnight',
    }
    const result = validate(data, EventPosterSchema)
    expect(result).toBeDefined()
    expect(result.title).toBe('Test Event')
    expect(result.dimensions).toBe('A4')
    expect(mockExit).not.toHaveBeenCalled()
  })

  test('valid custom hex-code palette object passes validation', () => {
    const data = {
      title: 'Custom Palette Event',
      colourPalette: {
        primary:    '#112233',
        secondary:  '#445566',
        accent:     '#778899',
        background: '#aabbcc',
        text:       '#ddeeff',
      },
    }
    const result = validate(data, EventPosterSchema)
    expect(result).toBeDefined()
    expect(result.colourPalette).toEqual({
      primary:    '#112233',
      secondary:  '#445566',
      accent:     '#778899',
      background: '#aabbcc',
      text:       '#ddeeff',
    })
    expect(mockExit).not.toHaveBeenCalled()
  })
})

describe('validate — failure cases', () => {
  test('missing required title field calls process.exit(1)', () => {
    const data = {
      colourPalette: 'midnight',
    }
    validate(data, EventPosterSchema)
    expect(mockExit).toHaveBeenCalledWith(1)
  })

  test('invalid colourPalette writes human-readable error to stderr before exit', () => {
    const data = {
      title: 'Test Event',
      colourPalette: 'not-a-valid-palette',
    }
    validate(data, EventPosterSchema)
    const stderrOutput = mockStderr.mock.calls.map(call => call[0]).join('')
    expect(stderrOutput).toContain('colourPalette')
    expect(mockExit).toHaveBeenCalledWith(1)
  })
})
