export function validate(data, schema) {
  const result = schema.safeParse(data)
  if (result.success) {
    return result.data
  }

  const formatted = result.error.format()

  function printErrors(obj, path) {
    for (const [key, value] of Object.entries(obj)) {
      if (key === '_errors') {
        if (value.length > 0) {
          const fieldPath = path || '<root>'
          for (const msg of value) {
            process.stderr.write(`${fieldPath}: ${msg}\n`)
          }
        }
      } else {
        printErrors(value, path ? `${path}.${key}` : key)
      }
    }
  }

  printErrors(formatted, '')
  process.exit(1)
}
