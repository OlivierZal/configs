// The published-library family preset: everything the API clients
// share. Each library's overlay keeps only its documented verdicts
// (the ignores of its own outputs, `'off'` ledgers) and its
// wire-protocol naming entry.
import { readFileSync } from 'node:fs'

import type { Linter } from 'eslint'
import { type Config, defineConfig } from 'eslint/config'
import { globs as tsGlobs } from 'typescript-eslint'
import stylistic from '@stylistic/eslint-plugin'
import perfectionist from 'eslint-plugin-perfectionist'

import {
  type ConfigWithExtends,
  type NamingConventionOptions,
  agentSessionsIgnore,
  changelogBlock,
  configFileGlob,
  configJsBlock,
  configTsBlock,
  jsdocBlock,
  jsonBlock,
  linterOptionsBlock,
  mainExtends,
  mainLanguageOptions,
  markdownBlock,
  packageJsonBlock,
  perfectionistSettings,
  sharedClassGroups,
  sharedClassGroupsTail,
  sharedMainRules,
  testNamingRules,
  testsBlock,
  typedocKeyEntry,
  wireNamingBlock,
  yamlBlock,
} from './shared.ts'

/**
 * What one library states of itself to the library preset: its wire
 * vocabulary and where it speaks it. The family policy is the preset's.
 */
export interface LibraryOptions {
  // Files something other than a module of the repository loads by its
  // path, beyond the family's conventions and the modules the manifest
  // publishes (a stand-in server a test spawns).
  readonly entryPointFiles?: readonly string[]
  // The wire-protocol naming entry (e.g. a `__brand` sentinel or split
  // register names) spliced into the naming convention.
  readonly wireNamingEntries?: readonly unknown[]
  // Where that vocabulary is allowed to appear. Left out, it applies
  // repo-wide, so a name of ours in the same shape passes unnoticed;
  // listed, the strict core holds everywhere else. Tests keep the wire
  // entries either way — doubles mirror payloads verbatim.
  readonly wireNamingFiles?: readonly string[]
}

const libraryNaming = (
  wireNamingEntries: NonNullable<LibraryOptions['wireNamingEntries']>,
): NamingConventionOptions => ({
  // `device` is excluded: its type includes `false` as a sentinel
  // but it is not a boolean flag.
  booleanFilter: { match: false, regex: '^device$' },
  extraEntries: wireNamingEntries,
})

// A module a consumer imports, as the manifest's `exports` map names
// it: a file the build emits, the module or its declarations.
const PUBLISHED_MODULE = /^\.\/dist\/(?<module>.+)\.(?:d\.ts|js)$/v

const stringLeaves = (node: unknown): string[] => {
  if (typeof node === 'string') {
    return [node]
  }
  return typeof node === 'object' && node !== null
    ? Object.values(node).flatMap((child) => stringLeaves(child))
    : []
}

/**
 * The source modules a library publishes, read off its manifest: every
 * `./dist/<module>.js` or `.d.ts` its `exports` map names is
 * `src/<module>.ts`, the family's libraries building `src` into `dist`.
 * The map is where a library states what a consumer may import, so
 * nothing restates it for the linter.
 * @param manifest - The parsed `package.json`.
 * @returns The source paths, each once, in the order the map names them.
 */
export const publishedEntryPoints = (manifest: unknown): string[] => {
  const exportsMap =
    typeof manifest === 'object' && manifest !== null && 'exports' in manifest
      ? manifest.exports
      : undefined
  const published = stringLeaves(exportsMap)
    .map((target) => PUBLISHED_MODULE.exec(target)?.groups?.module)
    .filter((module) => module !== undefined)
    .map((module) => `src/${module}.ts`)
  return [...new Set(published)]
}

// The manifest of the repository being linted: ESLint runs from its
// root, where the preset is called.
const readManifest = (): unknown =>
  JSON.parse(readFileSync('package.json', 'utf8'))

const libraryMainBlock = (
  naming: NamingConventionOptions,
  entryPointFiles: readonly string[],
): ConfigWithExtends => ({
  extends: mainExtends,
  files: [tsGlobs.ts, '*.config.{js,mjs}'],
  languageOptions: mainLanguageOptions,
  plugins: { '@stylistic': stylistic, perfectionist },
  rules: {
    ...sharedMainRules({
      entryPointFiles,
      extraneous: {
        devDependencies: [configFileGlob, 'tests/**'],
        includeTypes: true,
      },
      naming,
    }),
    // `src/temporal.ts` is the single sanctioned polyfill entry
    // point.
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['temporal-polyfill', 'temporal-polyfill/*'],
            message: 'Import Temporal/Intl from src/temporal.ts instead.',
          },
        ],
      },
    ],
    'perfectionist/sort-classes': [
      'error',
      {
        groups: [...sharedClassGroups, ...sharedClassGroupsTail],
        newlinesBetween: 1,
        newlinesInside: 1,
      },
    ],
  },
  settings: perfectionistSettings,
})

// TC39 decorator protocol: the replacement method receives the
// instance through `this` (no class body to put it in), and the
// `context` parameter is what pins the decorator kind at type level
// even when unused.
const decoratorsBlock: Config = {
  files: ['src/decorators/**/*.ts'],
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_context$',
        enableAutofixRemoval: { imports: true },
      },
    ],
    // The replacement methods must be `function` expressions: the
    // decorator protocol rebinds `this` at call time, which an arrow
    // cannot receive. LIVE, not dead: the rule does report a function
    // expression declaring a `this:` parameter — its `hasThisParameter`
    // check withholds only the SUGGESTION — five sites across the three
    // libraries' decorators without this off (measured 2026-09-28).
    'unicorn/consistent-function-style': 'off',
  },
}

const temporalBlock: Config = {
  files: ['src/temporal.ts'],
  rules: {
    // The sanctioned `temporal-polyfill` entry point is the one module
    // allowed to import it.
    'no-restricted-imports': 'off',
  },
}

// The vitest-concurrent pattern destructures the test-context `expect`
// (required for exact assertion counts), shadowing the module import by
// design. The other two options restate the main table's: dropping
// `hoist: 'all'` here had silently loosened the test block to the rule's
// `functions` default until 7.0.0.
const libraryTestShadow: Linter.RuleEntry = [
  'error',
  { allow: ['expect', 'Intl', 'Temporal'], builtinGlobals: true, hoist: 'all' },
]

const libraryPackageJsonRules: NonNullable<Config['rules']> = {
  // 1.14: the libraries publish to GitHub Packages, which accepts only a
  // package scoped to the repository owner — the same fact
  // `restrict-dependency-ranges` reads through its `^@olivierzal/`
  // selector — so the scope is imposed here, where the manifest is
  // published. `preferred` reports an unscoped or foreign-scoped name;
  // its fixer rewrites a `private: true` manifest only (a public one gets
  // a suggestion, measured in the rule source), so an unattended `--fix`
  // never renames a published package. NEVER move `preferred` to the
  // shared table: on the three private app manifests it would autofix
  // `com.melcloud` into `@olivierzal/com.melcloud` (one fixable report
  // per app, measured 2026-11-04); the app preset sets `allowed`.
  'package-json/prefer-scoped-name': ['error', { preferred: '@olivierzal' }],
  'package-json/require-homepage': 'error',
  'package-json/require-keywords': 'error',
  // A scoped package published to a non-default registry declares it:
  // three of the five libraries already carry
  // `{ registry: 'https://npm.pkg.github.com' }` (2026-09-27); the other
  // two gain it with their 7.0.0 adoption.
  'package-json/require-publishConfig': 'error',
  'package-json/require-types': 'error',
}

/**
 * The published-library family preset: everything the API clients and
 * the shared runtimes have in common. Each library's overlay keeps its
 * documented verdicts and its wire-protocol naming entry.
 * @param options - What the library states of itself.
 * @returns The flat config blocks, in the order ESLint applies them.
 */
export const library = (options: LibraryOptions = {}): Config[] => {
  const {
    entryPointFiles = [],
    wireNamingEntries = [],
    wireNamingFiles = [],
  } = options
  const naming = libraryNaming(wireNamingEntries)
  const isScoped = wireNamingFiles.length > 0
  const entryPoints = [
    ...publishedEntryPoints(readManifest()),
    ...entryPointFiles,
  ]

  return defineConfig([
    agentSessionsIgnore,
    linterOptionsBlock,
    jsdocBlock(['src/**/*.ts'], { isPublished: true }),
    libraryMainBlock(isScoped ? libraryNaming([]) : naming, entryPoints),
    // After the main block, so the scoped files win the override.
    ...(isScoped ? [wireNamingBlock(wireNamingFiles, naming)] : []),
    // The core policy, never the wire's (a config file speaks no wire),
    // plus the one tool-imposed shape of a library's root configs: the
    // typedoc map keys. Library-only — typedoc never runs on an app.
    configTsBlock({ ...libraryNaming([]), extraEntries: [typedocKeyEntry] }),
    configJsBlock,
    jsonBlock(),
    markdownBlock,
    changelogBlock,
    decoratorsBlock,
    temporalBlock,
    testsBlock({
      ...testNamingRules(naming),
      '@typescript-eslint/no-shadow': libraryTestShadow,
    }),
    yamlBlock,
    packageJsonBlock(libraryPackageJsonRules),
  ])
}
