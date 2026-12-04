// Self-hosted on the package's own library preset (dogfooding): what
// it publishes is documented like any library's exports, the fragments
// beneath keeping their intent comments inline.
import { type Config, defineConfig } from 'eslint/config'

import { library } from './src/eslint/library.ts'

const config: Config[] = defineConfig([
  // Fixtures are lint subjects the suite runs the presets against —
  // several carry deliberate violations.
  { ignores: ['coverage/', 'dist/', 'tests/fixtures/'] },
  ...library({
    // The stand-ins the script suites spawn with node, by their path.
    entryPointFiles: ['tests/github-stub.ts', 'tests/sonar-stub.ts'],
    wireNamingEntries: [
      // This repo's domain vocabulary: rule options keyed by
      // tool-imposed names (AST node types for `prefer-destructuring`
      // and `jsdoc/require-jsdoc`, case-style names for
      // `unicorn/filename-case`, the `Date` type `no-restricted-types`
      // bans) and the typedoc navigation label the contract tests
      // exercise.
      {
        filter: {
          match: true,
          regex:
            '^(?:ArrowFunctionExpression|AssignmentExpression|ClassDeclaration|ClassExpression|FunctionDeclaration|FunctionExpression|MethodDefinition|VariableDeclarator|SCREAMING_SNAKE_CASE|snake_case|GitHub|Date)$',
        },
        format: null,
        selector: 'objectLiteralProperty',
      },
    ],
  }),
  {
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    rules: {
      // A config package imports the host tools it configures as PEER
      // dependencies by design — the family rule assumes app/lib
      // repos, where a peer import would be a mistake.
      'import-x/no-extraneous-dependencies': [
        'error',
        {
          bundledDependencies: false,
          devDependencies: ['*.config.ts', 'tests/**'],
          includeTypes: true,
          optionalDependencies: false,
          peerDependencies: true,
        },
      ],
    },
  },
  {
    files: ['src/prettier/index.ts'],
    rules: {
      // Prettier's shareable-config protocol resolves the module's
      // DEFAULT export (`"prettier": "@olivierzal/configs/prettier"`).
      'import-x/no-default-export': 'off',
      'import-x/prefer-default-export': ['error', { target: 'any' }],
    },
  },
  {
    files: ['src/eslint/**/*.ts'],
    rules: {
      // Rule severities and AST selector strings are the DOMAIN here:
      // magic values and long option literals are the payload, not
      // noise.
      '@typescript-eslint/no-magic-numbers': 'off',
    },
  },
])

export default config
