import { Command } from 'commander'

const program = new Command()

program
  .name('generate')
  .description('Generate a poster from a template and content JSON')
  .option('-t, --template <name>', 'template name (maps to templates/<name>.js)')
  .option('-d, --data <path>', 'path to content JSON file')
  .option(
    '-o, --output <path>',
    'output file path (default: output/<template>-<timestamp>.png)',
  )
  .option('-f, --format <format>', 'output format: png | jpeg | pdf', 'png')
  .option('-q, --quality <n>', 'JPEG quality 1–100', (val) => parseInt(val, 10), 95)
  .option('--no-validate', 'skip JSON schema validation')

export default program
