import {
  type ViteUserConfig,
  configDefaults,
  defineConfig,
} from 'vitest/config'

// Relative import, not `@olivierzal/configs/vitest-coverage`: this repo
// does not install itself, and reading the source keeps the config in
// lockstep with the export the family consumes.
import { coverageDefaults } from './src/vitest/coverage.ts'

const config: ViteUserConfig = defineConfig({
  test: {
    coverage: { ...coverageDefaults, include: ['src/**/*.ts'] },
    // A fixture is data a suite reads: the project
    // `import-x/no-unused-modules` is run on holds a test file of its own.
    exclude: [...configDefaults.exclude, 'tests/fixtures/**'],
    include: ['tests/**/*.test.ts'],
  },
})

export default config
