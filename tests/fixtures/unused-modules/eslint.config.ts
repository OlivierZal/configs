// The library preset as a consumer calls it, from the root of a project
// that holds each kind of file something other than a module loads by
// its path, a `scripts` directory apart.
import { type Config, defineConfig } from 'eslint/config'

import { library } from '../../../src/eslint/library.ts'

const config: Config[] = defineConfig([
  ...library({ entryPointFiles: ['tests/stand-in.ts'] }),
])

export default config
