import { readFileSync } from 'fs'
import { resolve } from 'path'
import program from './lib/cli.js'
import {
  validate,
  resolvePalette,
  createCanvas,
  registerFonts,
  createLayout,
} from './poster-lib/index.js'

// 1. Parse CLI args
program.parse(process.argv)
const opts = program.opts()

const { template, data: dataPath, format, quality } = opts
const validateData = opts.validate // commander sets this to false when --no-validate is passed

if (!template) {
  console.error('Error: --template is required')
  process.exit(1)
}

if (!dataPath) {
  console.error('Error: --data is required')
  process.exit(1)
}

const timestamp = Date.now()
const outputPath = opts.output || `output/${template}-${timestamp}.${format === 'pdf' ? 'pdf' : format === 'jpeg' ? 'jpeg' : 'png'}`

// 2. Read and JSON-parse the data file
let data
try {
  const raw = readFileSync(resolve(dataPath), 'utf-8')
  data = JSON.parse(raw)
} catch (err) {
  console.error(`Error reading data file: ${err.message}`)
  process.exit(1)
}

// 3. Validate against per-template schema (unless --no-validate)
if (validateData !== false) {
  let schemaModule
  try {
    schemaModule = await import(`./schemas/${template}.schema.js`)
  } catch (err) {
    console.error(`Error loading schema for template "${template}": ${err.message}`)
    process.exit(1)
  }
  // Pick the first named export that isn't 'default', or the default export
  const schema = Object.values(schemaModule).find(v => v && typeof v === 'object' && typeof v.parse === 'function')
  if (!schema) {
    console.error(`No valid Zod schema found in schemas/${template}.schema.js`)
    process.exit(1)
  }
  data = validate(data, schema)
}

// 4. Resolve colour palette
const palette = resolvePalette(data.colourPalette)

// 5. Create canvas
const { canvas, ctx, w, h } = createCanvas(data.dimensions || 'A4', data.orientation || 'portrait')

// 6. Register fonts
registerFonts('assets/fonts/')

// 7 & 8. Dynamically import the template module (to get optional margin), then create layout
let templateModule
try {
  templateModule = await import(`./templates/${template}.js`)
} catch (err) {
  console.error(`Error loading template "${template}": ${err.message}`)
  process.exit(1)
}

const margin = typeof templateModule.margin === 'number' ? templateModule.margin : 120
const layout = createLayout(w, h, { margin })

// 9. Render — abort on error without writing any file
const helpers = {
  palette,
  layout,
  // expose the full poster-lib API for convenience
  ...await import('./poster-lib/index.js'),
}

try {
  await templateModule.render(ctx, data, helpers)
} catch (err) {
  console.error(`Render error: ${err.message}`)
  process.exit(1)
}

// 10. Save output
const saveOpts = { format: format === 'jpeg' ? 'jpeg' : format === 'pdf' ? 'pdf' : 'png' }

if (format === 'jpeg') {
  saveOpts.quality = quality
}

if (format === 'pdf') {
  // Derive PDF page size from data.dimensions
  if (typeof data.dimensions === 'string') {
    saveOpts.page = data.dimensions
  } else if (data.dimensions && typeof data.dimensions === 'object') {
    // Convert pixels at 300 DPI to points at 72 DPI
    const ptW = Math.round((data.dimensions.width / 300) * 72)
    const ptH = Math.round((data.dimensions.height / 300) * 72)
    saveOpts.page = [ptW, ptH]
  }
}

try {
  await canvas.saveAs(outputPath, saveOpts)
} catch (err) {
  console.error(`Error saving output: ${err.message}`)
  process.exit(1)
}

// 11. Log output path and canvas dimensions
console.log(`Output: ${outputPath} (${w}×${h}px)`)
