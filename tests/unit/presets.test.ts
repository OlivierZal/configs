import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

import type { Config } from 'eslint/config'
import { ESLint } from 'eslint'
import { format } from 'prettier'
import { parser, plugin } from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import stylistic from '@stylistic/eslint-plugin'
import unicorn from 'eslint-plugin-unicorn'

import { homeyApp } from '../../src/eslint/homey-app.ts'
import { library, publishedEntryPoints } from '../../src/eslint/library.ts'
import { jsdocBlock, mainLanguageOptions } from '../../src/eslint/shared.ts'
import { asArray, asRecord, asString, repoRoot } from '../helpers.ts'
import packageJson from '../../package.json' with { type: 'json' }

const appPreset = homeyApp({
  bundledSourceGlobs: ['settings/**'],
  defaultExportFiles: ['api.mts', 'app.mts'],
  jsdocFiles: ['lib/**/*.mts'],
  webviewFloorFiles: ['settings/**/*.mts'],
})

const libraryPreset = library({
  wireNamingEntries: [
    {
      filter: { match: true, regex: '^__brand$' },
      format: null,
      selector: 'typeProperty',
    },
  ],
})

const libraryWith = (
  wireNamingEntries: readonly unknown[],
  wireNamingFiles: readonly string[] = [],
): Config[] => library({ wireNamingEntries, wireNamingFiles })

const homeyAppWith = (
  wireNamingEntries: readonly unknown[],
  wireNamingFiles: readonly string[] = [],
): Config[] =>
  homeyApp({
    bundledSourceGlobs: ['settings/**'],
    defaultExportFiles: ['api.mts', 'app.mts'],
    jsdocFiles: ['lib/**/*.mts'],
    webviewFloorFiles: ['settings/**/*.mts'],
    wireNamingEntries,
    wireNamingFiles,
  })

// The floor block's own table; its `extends` lands as a sibling entry
// carrying the same files.
const floorEntry = appPreset.find(
  (entry) =>
    entry.rules !== undefined &&
    Object.hasOwn(entry.rules, 'require-unicode-regexp') &&
    entry.files?.includes('settings/**/*.mts') === true,
)

// Each preset with files standing for every block it carries (`app.json`
// and `locales/*.json` are ignored by design and resolve to nothing, so
// they are not listed).
const presets = [
  {
    files: [
      'app.mts',
      'api.mts',
      'lib/homey.mts',
      'lib/device.mts',
      'settings/index.mts',
      'settings/index.html',
      'settings/index.css',
      'package.json',
      'README.md',
      '.github/workflows/ci.yml',
      'tests/unit/x.test.ts',
      'eslint.config.ts',
      'typedoc.config.js',
    ],
    preset: appPreset,
    presetName: 'homeyApp',
  },
  {
    files: [
      'src/index.ts',
      'src/decorators/x.ts',
      'src/temporal.ts',
      'package.json',
      'tsconfig.json',
      'README.md',
      'CHANGELOG.md',
      '.github/workflows/ci.yml',
      'tests/unit/x.test.ts',
      'eslint.config.ts',
      'typedoc.config.js',
    ],
    preset: libraryPreset,
    presetName: 'library',
  },
]

const representativeCases = presets.flatMap(({ files, preset, presetName }) =>
  files.map((file) => ({ file, preset, presetName })),
)

const resolvedCwd = fileURLToPath(
  new URL('../fixtures/resolved/', import.meta.url),
)

const resolveRules = async (
  preset: Config[],
  file: string,
): Promise<Record<string, unknown>> => {
  const eslint = new ESLint({
    cwd: resolvedCwd,
    overrideConfig: preset,
    overrideConfigFile: true,
  })
  return asRecord(
    asRecord(
      await eslint.calculateConfigForFile(file),
      `the resolved config of ${file}`,
    ).rules,
    'rules',
  )
}

const severityOf = (entry: unknown): unknown =>
  Array.isArray(entry) ? entry[0] : entry

const warnRules = (rules: Record<string, unknown>): string[] =>
  Object.entries(rules)
    .filter(([, entry]) => severityOf(entry) === 1)
    .map(([ruleId]) => ruleId)

// The type-checked main block is the one that enables the project
// service; scoped blocks legitimately override it for their own files.
const mainRulesOf = (preset: typeof appPreset): NonNullable<Config['rules']> =>
  preset.find(
    (entry) =>
      entry.languageOptions?.parserOptions !== undefined &&
      entry.languageOptions.parserOptions !== null &&
      Object.hasOwn(entry.languageOptions.parserOptions, 'projectService') &&
      entry.rules !== undefined,
  )?.rules ?? {}

// Minimal page satisfying every quality rule the preset keeps, so a
// mutation below can only raise its own message. Written the way
// Prettier writes it, which is the point: the same bytes must survive
// both the formatter and the linter.
const HTML_PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1" name="viewport" />
    <title>t</title>
  </head>
  <body>
    <p class="a">x</p>
  </body>
</html>
`

const htmlBlocks = appPreset.filter(
  (entry) => entry.files?.includes('**/*.html') === true,
)

const lintHtml = async (text: string): Promise<(string | null)[]> => {
  const eslint = new ESLint({
    overrideConfig: htmlBlocks,
    overrideConfigFile: true,
  })
  // The path must sit inside the cwd: `lintText` silently reports
  // nothing for a path outside it, which would turn every assertion
  // here into a comparison against an empty list it never populated.
  const [result] = await eslint.lintText(text, {
    filePath: 'settings/index.html',
  })
  return result?.messages.map(({ ruleId }) => ruleId) ?? []
}

const lintJsdoc = async (
  text: string,
  { isPublished = true }: { isPublished?: boolean } = {},
): Promise<{ output: string | undefined; ruleIds: (string | null)[] }> => {
  const eslint = new ESLint({
    fix: true,
    overrideConfig: jsdocBlock(['lib/*.js'], { isPublished }),
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, { filePath: 'lib/sample.js' })
  return {
    output: result?.output,
    ruleIds: result?.messages.map(({ ruleId }) => ruleId) ?? [],
  }
}

describe(homeyApp, () => {
  it('should carry the webview floor on the given files only', () => {
    expect(floorEntry).toBeDefined()
    expect(floorEntry?.rules?.['require-unicode-regexp']).toStrictEqual([
      'error',
      { requireFlag: 'u' },
    ])
  })

  // The floor is an ENGINE, not an edition: es-x's es2023 table is
  // corrected where the iOS 16.4 WebKit ships a later-edition feature
  // (four es2024, `Array.fromAsync` es2026 in the table), the `v`
  // flag is refused once (by `require-unicode-regexp`, the twin off), a
  // Web API es-x cannot see is banned by hand, and the hand selectors the
  // table replaced are gone.
  it('should correct the edition table by the engine', () => {
    const rules = floorEntry?.rules ?? {}

    expect(rules['es-x/no-array-fromasync']).toBe('off')
    expect(rules['es-x/no-atomics-waitasync']).toBe('off')
    expect(rules['es-x/no-regexp-v-flag']).toBe('off')
    expect(rules['es-x/no-resizable-and-growable-arraybuffers']).toBe('off')
    expect(rules['es-x/no-string-prototype-iswellformed']).toBe('off')
    expect(rules['es-x/no-string-prototype-towellformed']).toBe('off')
    expect(rules['import-x/no-nodejs-modules']).toBe('error')
    expect(JSON.stringify(rules['no-restricted-properties'])).toContain(
      'AbortSignal',
    )
    expect(rules).not.toHaveProperty('no-restricted-syntax')
  })

  // A block's options replace the main block's: the floor restates the
  // naming entry beside its own rules, or a floor file would lose it.
  it('should refuse a directive on a floor rule and on the naming rule', () => {
    expect(
      floorEntry?.rules?.[
        '@eslint-community/eslint-comments/no-restricted-disable'
      ],
    ).toStrictEqual([
      'error',
      '@typescript-eslint/naming-convention',
      'es-x/*',
      'import-x/no-nodejs-modules',
      'no-restricted-properties',
      'require-unicode-regexp',
    ])
  })

  it('should pin the main rule inventory', () => {
    expect(
      Object.keys(mainRulesOf(appPreset)).toSorted((first, second) =>
        first.localeCompare(second),
      ),
    ).toMatchSnapshot()
  })

  // The exemption travels with the consumer that documents it; the rule
  // itself is the shared table's, bare where nothing is exempted.
  it('should hand the namespace exemptions to avoid-namespace-import', () => {
    const rules = mainRulesOf(
      homeyApp({
        bundledSourceGlobs: ['settings/**'],
        defaultExportFiles: ['api.mts', 'app.mts'],
        jsdocFiles: ['lib/**/*.mts'],
        namespaceImportAllow: ['@olivierzal/melcloud-api/classic'],
        webviewFloorFiles: ['settings/**/*.mts'],
      }),
    )

    expect(rules['import-x/avoid-namespace-import']).toStrictEqual([
      'error',
      { allowList: ['@olivierzal/melcloud-api/classic'] },
    ])
    expect(mainRulesOf(appPreset)['import-x/avoid-namespace-import']).toBe(
      'error',
    )
    expect(mainRulesOf(libraryPreset)['import-x/avoid-namespace-import']).toBe(
      'error',
    )
  })

  // A suite is typed like the code it tests: no block of the preset
  // takes the `any` rules away from a test file, an app's own double of
  // its device included.
  it.each(['tests/unit/x.test.ts', 'tests/unit/app.test.ts'])(
    'should hold %s to the any rules',
    async (file) => {
      const rules = await resolveRules(appPreset, file)

      expect(
        [
          '@typescript-eslint/no-explicit-any',
          '@typescript-eslint/no-unsafe-assignment',
          '@typescript-eslint/no-unsafe-call',
          '@typescript-eslint/no-unsafe-member-access',
        ].map((rule) => severityOf(rules[rule])),
      ).toStrictEqual([2, 2, 2, 2])
    },
  )
})

// The HTML handover is the one place `eslint-config-prettier` cannot
// help: it disables no `html/` rule at all, so the split between what
// Prettier formats and what the preset still lints is hand-maintained —
// and only a real Prettier run can prove it lands where it claims.
describe('html formatting handover', () => {
  it('should accept what Prettier produces', async () => {
    const formatted = await format(HTML_PAGE, { parser: 'html' })

    await expect(lintHtml(formatted)).resolves.toStrictEqual([])
  })

  // The formatter's job, given up here: four-space indent, padded tags
  // and single quotes are all rewritten by the very next `format` run,
  // so reporting them would only duplicate it.
  it('should leave formatting alone', async () => {
    const misformatted = HTML_PAGE.replace(
      '    <p class="a">x</p>',
      "        <p    class='a'  >x</p>",
    )

    await expect(lintHtml(misformatted)).resolves.toStrictEqual([])
  })

  // The counterweight: no formatter invents an ARIA role, so the
  // quality half must survive the handover intact.
  it('should still reject an invalid ARIA role', async () => {
    const invalid = HTML_PAGE.replace(
      '<p class="a">x</p>',
      '<p role="not-a-role">x</p>',
    )

    await expect(lintHtml(invalid)).resolves.toStrictEqual([
      'html/no-invalid-role',
    ])
  })
})

const cssBlocks = appPreset.filter(
  (entry) => entry.files?.includes('**/*.css') === true,
)

const lintCss = async (text: string): Promise<(string | null)[]> => {
  const eslint = new ESLint({
    overrideConfig: cssBlocks,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, {
    filePath: 'settings/index.css',
  })
  return result?.messages.map(({ ruleId }) => ruleId) ?? []
}

// `unicorn/require-spread-parentheses` is a live `off` on one claim:
// the formatter already writes every parenthesis it asks for. Only a
// real Prettier run can hold that claim, so the rule runs here alone,
// over one spread of each node kind it checks — reported as written,
// silent once formatted.
const UNPARENTHESIZED_SPREADS = `export const spreads = async function* (
  flag: boolean,
  list: number[],
  other: number[],
  loose: unknown,
  pending: Promise<number[]>,
): AsyncGenerator<unknown, void, number[]> {
  let target: number[] = []
  yield { ...flag && { list } }
  yield [...list ?? other]
  yield [...flag ? list : other]
  yield [...'a' + 'b']
  yield [...target = list]
  yield [...loose as number[]]
  yield [...list satisfies number[]]
  yield [...<number[]>loose]
  yield [...await pending]
  yield [...yield target]
}
`

const SPREAD_KINDS = 10

const lintSpreads = async (text: string): Promise<(string | null)[]> => {
  const eslint = new ESLint({
    overrideConfig: [
      {
        files: ['**/*.ts'],
        languageOptions: { parser },
        plugins: { unicorn },
        rules: { 'unicorn/require-spread-parentheses': 'error' },
      },
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, { filePath: 'src/spreads.ts' })
  return result?.messages.map(({ ruleId }) => ruleId) ?? []
}

describe('spread parentheses handover', () => {
  it('should report each spread as written', async () => {
    await expect(lintSpreads(UNPARENTHESIZED_SPREADS)).resolves.toStrictEqual(
      Array.from(
        { length: SPREAD_KINDS },
        () => 'unicorn/require-spread-parentheses',
      ),
    )
  })

  it('should find nothing left in what Prettier produces', async () => {
    const formatted = await format(UNPARENTHESIZED_SPREADS, {
      parser: 'typescript',
    })

    await expect(lintSpreads(formatted)).resolves.toStrictEqual([])
  })
})

// `@stylistic/max-len` holds comments to the print width and leaves
// every code line to Prettier. The preset's own options run alone over
// one line of each kind they must tell apart: a long comment reports,
// long code, a URL and vitest's one-line pragma pass, and a directive
// description wrapped in block form still disables the next line.
const COMMENT_WIDTH_SAMPLE = `// ${'word '.repeat(16).trimEnd()}
export const value = '${'x'.repeat(100)}'
// https://example.com/${'a'.repeat(80)}
// @vitest-environment-options {"settings": {"disableJavaScriptFileLoading": true}}
/* eslint-disable-next-line no-debugger -- a description long enough to
   wrap onto a second line of its block */
debugger
`

const lintCommentWidth = async (
  maxLen: NonNullable<Config['rules']>[string],
): Promise<{ line: number; ruleId: string | null }[]> => {
  const eslint = new ESLint({
    overrideConfig: [
      {
        files: ['**/*.ts'],
        languageOptions: { parser },
        linterOptions: { reportUnusedDisableDirectives: 'error' },
        plugins: { '@stylistic': stylistic },
        rules: { '@stylistic/max-len': maxLen, 'no-debugger': 'error' },
      },
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(COMMENT_WIDTH_SAMPLE, {
    filePath: 'src/comments.ts',
  })
  return result?.messages.map(({ line, ruleId }) => ({ line, ruleId })) ?? []
}

// Resolved per file, so the run proves the rule survives the whole
// preset — eslint-config-prettier's `0` included, and the test and
// config blocks layered after the main one — in sources, suites and
// config files alike.
describe('comment width', () => {
  it.each([
    { file: 'app.mts', preset: appPreset },
    { file: 'tests/unit/app.test.ts', preset: appPreset },
    { file: 'eslint.config.ts', preset: appPreset },
    { file: 'src/index.ts', preset: libraryPreset },
    { file: 'tests/unit/x.test.ts', preset: libraryPreset },
  ])(
    'should report the long comment alone in $file',
    async ({ file, preset }) => {
      const rules = await resolveRules(preset, file)
      const [severity, ...options] = asArray(
        rules['@stylistic/max-len'],
        `the resolved max-len entry of ${file}`,
      )

      expect(severity).toBe(2)
      await expect(
        lintCommentWidth(['error', ...options]),
      ).resolves.toStrictEqual([{ line: 1, ruleId: '@stylistic/max-len' }])
    },
  )
})

// The CSS gate is bound to the same engine as the JS floor — the iOS
// 16.4 WebKit — through a Baseline year, plus an exact-name allowlist
// for what that engine shipped ahead of the other browsers. Real lint
// runs, both ways: a feature above the floor is rejected, and the
// allowlisted ones pass where the year alone would refuse them.
describe('css baseline floor', () => {
  it('should bind the year to the floor and allow features by name', () => {
    expect(
      cssBlocks
        .map((entry) => entry.rules?.['css/use-baseline'])
        .filter((option) => Array.isArray(option)),
    ).toStrictEqual([
      [
        'error',
        {
          allowFunctions: ['color-mix'],
          allowProperties: ['mask-image', 'outline'],
          available: 2022,
        },
      ],
    ])
  })

  it.each([
    { css: 'a {\n  text-wrap: balance;\n}\n', feature: 'text-wrap' },
    {
      css: '@starting-style {\n  a {\n    color: red;\n  }\n}\n',
      feature: '@starting-style',
    },
    // Safari 16.5 features: 2023 would admit them, 2022 rejects them —
    // the rows that hold the year where the floor put it.
    { css: 'a:user-valid {\n  color: red;\n}\n', feature: ':user-valid' },
    { css: 'a {\n  & b {\n    color: red;\n  }\n}\n', feature: '`&` nesting' },
  ])('should reject $feature, above the floor', async ({ css }) => {
    await expect(lintCss(css)).resolves.toContain('css/use-baseline')
  })

  it('should accept what WebKit shipped before the floor', async () => {
    await expect(
      lintCss(
        'a {\n  color: color-mix(in srgb, red, blue);\n  mask-image: none;\n  outline: none;\n}\n',
      ),
    ).resolves.toStrictEqual([])
  })
})

// A selector is held to the two bounds the published selector guides
// share, three compounds and no id, and to no other count: a universal
// reset and a class-heavy compound are not what the rule is asked to
// report.
describe('css selector bounds', () => {
  it('should report a selector four compounds deep', async () => {
    await expect(
      lintCss('.a .b .c .d {\n  color: red;\n}\n'),
    ).resolves.toStrictEqual(['css/selector-complexity'])
  })

  it.each(['#a', 'p#a', '.a > #b', '.a, #b', '#a[hidden]'])(
    'should report the id in %s',
    async (selector) => {
      await expect(
        lintCss(`${selector} {\n  color: red;\n}\n`),
      ).resolves.toStrictEqual(['css/selector-complexity'])
    },
  )

  it('should accept three compounds, a reset, a class-heavy compound and an attribute', async () => {
    await expect(
      lintCss(
        '*,\n*::before {\n  color: red;\n}\n\n.a.b.c.d {\n  color: blue;\n}\n\n.a > .b + .c {\n  color: green;\n}\n\n.a[hidden] {\n  display: none;\n}\n',
      ),
    ).resolves.toStrictEqual([])
  })
})

// The one pseudo-element the three settings pages need — hiding a
// `<summary>` marker on the WebKit the floor admits — is allowed by
// exact name, and every other unknown selector still reports. The rule
// is eslint-cssicorn's since unicorn 77, whose own id is a deprecated
// stub that lints nothing and rejects the `allow` option — which is
// what this real run guards against.
describe('css unknown pseudo-selectors', () => {
  it('should allow the details marker by name', async () => {
    await expect(
      lintCss('summary::-webkit-details-marker {\n  display: none;\n}\n'),
    ).resolves.toStrictEqual([])
  })

  it('should still report any other unknown pseudo-selector', async () => {
    await expect(lintCss('a::-foo {\n  color: red;\n}\n')).resolves.toContain(
      'cssicorn/no-unknown-pseudo-selectors',
    )
  })
})

// `check-param-names` has ONE switch for two fixes: `enableFixer`
// reorders out-of-order tags, and deletes a duplicate `@param` with the
// prose a human wrote after it. Nothing keeps the first without the
// second, so the fixer is withheld, and only a real `--fix` run can
// show the three cases stay reports.
// The jsdoc block over TypeScript, for what only a generic signature
// shows: the type-parameter tag.
const lintJsdocTs = async (
  text: string,
): Promise<{ output: string | undefined; ruleIds: (string | null)[] }> => {
  const eslint = new ESLint({
    fix: true,
    overrideConfig: [
      { files: ['lib/*.ts'], languageOptions: { parser } },
      jsdocBlock(['lib/*.ts'], { isPublished: true }),
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, { filePath: 'lib/sample.ts' })
  return {
    output: result?.output,
    ruleIds: result?.messages.map(({ ruleId }) => ruleId) ?? [],
  }
}

describe('jsdoc param fixers', () => {
  it.each([
    {
      block: ` * @param count - How many devices the building holds.
 * @param name - The building's display name.`,
      caseName: 'out-of-order param tags',
    },
    {
      block: ` * @param name - The building's display name.
 * @param count - How many devices the building holds.
 * @param count - The same count, said twice.`,
      caseName: 'a duplicate param',
    },
    {
      block: ` * @param name - The building's display name.
 * @param count - How many devices the building holds.
 * @param ghost - A parameter this function does not take.`,
      caseName: 'an orphan param',
    },
  ])(
    'should report $caseName without rewriting the block',
    async ({ block }) => {
      const { output, ruleIds } = await lintJsdoc(`/**
 * Joins a building name to its device count.
${block}
 * @returns The joined label.
 */
export const label = (name, count) => \`\${name} (\${count})\`
`)

      expect(ruleIds).toContain('jsdoc/check-param-names')
      expect(output).toBeUndefined()
    },
  )
})

// The verdicts of the 2026-11-21 reading that a table entry alone does
// not show: what each rule reports, and what its fixer is allowed to
// write, on a real `--fix` run.
describe('the jsdoc table on real blocks', () => {
  // `check-tag-names` keeps its synonym renames with the fixer off. What
  // the switch withholds is the removal of a tag TypeScript makes
  // redundant: it strips the tag's name alone, and the text it leaves
  // reads as the end of the tag above.
  it('should rename a synonym and leave a redundant tag to its author', async () => {
    const { output, ruleIds } = await lintJsdoc(`/**
 * Joins a building name to its device count.
 * @param name - The building's display name.
 * @enum Of labels.
 * @return The joined label.
 */
export const label = (name) => \`\${name}\`
`)

    expect(ruleIds).toStrictEqual(['jsdoc/check-tag-names'])
    expect(output).toContain(' * @returns The joined label.')
    expect(output).toContain(' * @enum Of labels.')
  })

  // The fixer writes \`{@link url|label}\` with the label glued on.
  it('should report a bare see URL without rewriting it', async () => {
    const { output, ruleIds } = await lintJsdoc(`/**
 * Joins a building name to its device count.
 * @param name - The building's display name.
 * @returns The joined label.
 * @see https://example.com/labels
 */
export const label = (name) => \`\${name}\`
`)

    expect(ruleIds).toContain('jsdoc/normalize-see-links')
    expect(output).toBeUndefined()
  })

  // A missing `@param` does not determine its correction: the fixer
  // writes a stub with no description, and a placeholder name for a
  // destructured parameter.
  it('should report a missing param without writing a stub', async () => {
    const { output, ruleIds } = await lintJsdoc(`/**
 * Joins a building name to its device count.
 * @param name - The building's display name.
 * @returns The joined label.
 */
export const label = (name, count) => \`\${name} (\${count})\`
`)

    expect(ruleIds).toStrictEqual(['jsdoc/require-param'])
    expect(output).toBeUndefined()
  })

  // What the `require-param` fixer writes for a destructured parameter:
  // a placeholder name nobody chose.
  it('should refuse a placeholder parameter name', async () => {
    const { ruleIds } = await lintJsdoc(`/**
 * Joins a building name to its device count.
 * @param root0 - The building.
 * @param root0.name - The building's display name.
 * @returns The joined label.
 */
export const label = ({ name }) => \`\${name}\`
`)

    expect(ruleIds).toContain('jsdoc/match-name')
  })

  // TypeScript's language service reads a \`@throws\` that opens on an
  // inline link as a brace type: the hover shows the tag broken.
  it('should refuse a throws tag that opens on an inline link', async () => {
    const { ruleIds } = await lintJsdoc(`/**
 * Joins a building name to its device count.
 * @param name - The building's display name.
 * @returns The joined label.
 * @throws {@link RangeError} when the name is empty.
 */
export const label = (name) => {
  if (name === '') {
    throw new RangeError('empty')
  }
  return \`\${name}\`
}
`)

    expect(ruleIds).toContain('jsdoc/no-restricted-syntax')
  })

  // A written block is held whole wherever it sits: what an internal
  // helper throws is asked for as on an export (no `publicOnly`).
  it('should ask an unexported helper for its throws tag', async () => {
    const { ruleIds } = await lintJsdoc(
      `/**
 * Joins a building name to its device count.
 * @param name - The building's display name.
 * @returns The joined label.
 */
const label = (name) => {
  if (name === '') {
    throw new RangeError('empty')
  }
  return \`\${name}\`
}
`,
      { isPublished: false },
    )

    expect(ruleIds).toStrictEqual(['jsdoc/require-throws'])
  })

  // JSDoc's `@template` stays the type-parameter tag though
  // `flat/recommended-tsdoc` prefers TSDoc's `@typeParam` since jsdoc
  // 65.9: TypeScript's hover reads only the first, and so do the rules
  // that check a description.
  it('should rename a typeParam tag to template and accept it', async () => {
    const { output, ruleIds } = await lintJsdocTs(`/**
 * Wraps a value in a one-element list.
 * @typeParam T - The type of the value.
 * @param value - The value to wrap.
 * @returns The list.
 */
export const wrap = <T>(value: T): T[] => [value]
`)

    expect(ruleIds).toStrictEqual([])
    expect(output).toContain(' * @template T - The type of the value.')
  })

  // A lowercase description that ends in a period: what the capital
  // check alone catches, once the name is off the tag.
  it('should hold a template description to a sentence', async () => {
    const { ruleIds } = await lintJsdocTs(`/**
 * Wraps a value in a one-element list.
 * @template T - the type of the value.
 * @param value - The value to wrap.
 * @returns The list.
 */
export const wrap = <T>(value: T): T[] => [value]
`)

    expect(ruleIds).toStrictEqual(['jsdoc/match-description'])
  })

  it('should ask a template tag for its description', async () => {
    const { ruleIds } = await lintJsdocTs(`/**
 * Wraps a value in a one-element list.
 * @template T
 * @param value - The value to wrap.
 * @returns The list.
 */
export const wrap = <T>(value: T): T[] => [value]
`)

    expect(ruleIds).toContain('jsdoc/require-template-description')
  })

  it('should accept a throws tag that names its error before the link', async () => {
    const { ruleIds } = await lintJsdoc(`/**
 * Joins a building name to its device count.
 * @param name - The building's display name.
 * @returns The joined label.
 * @throws A {@link RangeError} when the name is empty.
 */
export const label = (name) => {
  if (name === '') {
    throw new RangeError('empty')
  }
  return \`\${name}\`
}
`)

    expect(ruleIds).toStrictEqual([])
  })

  // Presence is the publication's: a library's export carries its own
  // block, an app publishes nothing and keeps \`//\` notes.
  it.each([
    { expected: ['jsdoc/require-jsdoc'], isPublished: true },
    { expected: [], isPublished: false },
  ])(
    'should ask an undocumented export for a block only when published ($isPublished)',
    async ({ expected, isPublished }) => {
      const { output, ruleIds } = await lintJsdoc(
        `// Joins a building name to its device count.
export const label = (name) => \`\${name}\`
`,
        { isPublished },
      )

      expect(ruleIds).toStrictEqual(expected)
      expect(output).toBeUndefined()
    },
  )
})

// The unicorn 77 HTML rules, taken one by one rather than through the
// preset that would drag two ledger refusals along; the build product the
// pages reference is the one exemption of `no-missing-local-resource`.
describe('the HTML block and unicorn 77', () => {
  const htmlRules = Object.fromEntries(
    htmlBlocks.flatMap((entry) => Object.entries(entry.rules ?? {})),
  )

  it.each([
    'unicorn/consistent-compound-words',
    'unicorn/no-abusive-eslint-disable',
    'unicorn/no-conflicting-constraints',
    'unicorn/no-ineffective-csp-directives',
    'unicorn/no-invalid-integrity',
    'unicorn/prefer-https',
    'unicorn/relative-url-style',
  ])('should run %s at error on HTML', (rule) => {
    expect(htmlRules[rule]).toBe('error')
  })

  it('should report a stylesheet the page links and the tree lacks', async () => {
    await expect(
      lintHtml(
        HTML_PAGE.replace(
          '    <title>t</title>\n',
          '    <title>t</title>\n    <link href="missing.css" rel="stylesheet" />\n',
        ),
      ),
    ).resolves.toStrictEqual(['unicorn/no-missing-local-resource'])
  })

  it('should still check an index.js the build does not write', async () => {
    await expect(
      lintHtml(
        HTML_PAGE.replace(
          '    <title>t</title>\n',
          '    <title>t</title>\n    <script defer src="vendor/index.js"></script>\n',
        ),
      ),
    ).resolves.toStrictEqual(['unicorn/no-missing-local-resource'])
  })

  it('should leave the bundle the build writes to the bundler', async () => {
    await expect(
      lintHtml(
        HTML_PAGE.replace(
          '    <title>t</title>\n',
          '    <title>t</title>\n    <script defer src="index.js"></script>\n',
        ),
      ),
    ).resolves.toStrictEqual([])
  })
})

// `extends` lands as entries whose `files` pair the block's glob with
// the extended config's own, so the glob is looked for one level down.
const markdownBlocks = appPreset.filter(
  (entry) => entry.files?.flat().includes('**/*.md') === true,
)

const lintMarkdown = async (text: string): Promise<(string | null)[]> => {
  const eslint = new ESLint({
    overrideConfig: markdownBlocks,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, { filePath: 'docs/guide.md' })
  return result?.messages.map(({ ruleId }) => ruleId) ?? []
}

const jsonBlocks = appPreset.filter(
  (entry) => entry.files?.flat().includes('**/*.json') === true,
)

const lintJson = async (text: string): Promise<(string | null)[]> => {
  const eslint = new ESLint({
    overrideConfig: jsonBlocks,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, {
    filePath: 'drivers/probe.json',
  })
  return result?.messages.map(({ ruleId }) => ruleId) ?? []
}

const yamlBlocks = appPreset.filter(
  (entry) => entry.files?.includes('**/*.{yaml,yml}') === true,
)

const lintYaml = async (
  filePath: string,
  text = 'name: probe\n',
): Promise<(string | null)[]> => {
  const eslint = new ESLint({
    overrideConfig: yamlBlocks,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, { filePath })
  return result?.messages.map(({ ruleId }) => ruleId) ?? []
}

// The numeric character references the probes below hand to the rule
// that refuses them. That rule lints this file too, so the two
// spellings stand once, here, and each probe names the one it takes.
/* eslint-disable-next-line unicorn/prefer-named-character-references --
   the numeric references under test, decimal and hexadecimal */
const NUMERIC_REFERENCES = { decimal: '&#169;', hex: '&#xA0;' } as const

// Unicorn 81 and html-eslint 0.70 on the surfaces that are not code: a
// page orders its critical `<meta>` tags among themselves and names the
// characters it escapes, Markdown names them too, a stylesheet writes
// one remark as one block, and a YAML file name is still checked
// beside the templates GitHub names.
describe('unicorn 81 and html-eslint 0.70 beyond code', () => {
  it('should report a viewport declared before the encoding', async () => {
    await expect(
      lintHtml(
        HTML_PAGE.replace(
          '    <meta charset="utf-8" />\n    <meta content="width=device-width, initial-scale=1" name="viewport" />\n',
          '    <meta content="width=device-width, initial-scale=1" name="viewport" />\n    <meta charset="utf-8" />\n',
        ),
      ),
    ).resolves.toStrictEqual(['html/head-order'])
  })

  it('should report a numeric character reference in a page', async () => {
    await expect(
      lintHtml(
        HTML_PAGE.replace(
          '<p class="a">x</p>',
          () => `<p class="a">x${NUMERIC_REFERENCES.hex}y</p>`,
        ),
      ),
    ).resolves.toStrictEqual(['unicorn/prefer-named-character-references'])
  })

  it('should report a numeric character reference in Markdown', async () => {
    await expect(
      lintMarkdown(
        `# Guide\n\nA copyright ${NUMERIC_REFERENCES.decimal} sign.\n`,
      ),
    ).resolves.toStrictEqual(['unicorn/prefer-named-character-references'])
  })

  it('should report a numeric character reference in a JSON string', async () => {
    await expect(
      lintJson(`{ "title": "A${NUMERIC_REFERENCES.decimal}B" }\n`),
    ).resolves.toStrictEqual(['unicorn/prefer-named-character-references'])
  })

  it('should report two one-line comments in a stylesheet', async () => {
    await expect(
      lintCss(
        '/* The first remark. */\n/* The second remark. */\n.a {\n  color: red;\n}\n',
      ),
    ).resolves.toStrictEqual(['unicorn/no-adjacent-block-comments'])
  })

  it.each([
    { expected: ['unicorn/filename-case'], filePath: '.github/Bad_Name.yml' },
    { expected: [], filePath: '.github/ISSUE_TEMPLATE/Bug_Report.yml' },
  ])('should judge the name of $filePath', async ({ expected, filePath }) => {
    await expect(lintYaml(filePath)).resolves.toStrictEqual(expected)
  })

  it('should report a numeric character reference in a YAML string', async () => {
    await expect(
      lintYaml(
        '.github/ISSUE_TEMPLATE/bug-report.yml',
        `body: 'A${NUMERIC_REFERENCES.hex}B'\nname: probe\n`,
      ),
    ).resolves.toStrictEqual(['unicorn/prefer-named-character-references'])
  })
})

// The main table's own entries for the named rules, alone, over one
// TypeScript text, fixers on.
const lintWithEntries = async (
  preset: typeof appPreset,
  ruleIds: readonly string[],
  text: string,
): Promise<{ output: string | undefined; ruleIds: (string | null)[] }> => {
  const rules = mainRulesOf(preset)
  const eslint = new ESLint({
    fix: true,
    overrideConfig: [
      {
        files: ['**/*.ts'],
        languageOptions: { parser },
        plugins: {
          '@stylistic': stylistic,
          '@typescript-eslint': plugin,
          unicorn,
        },
        rules: Object.fromEntries(
          ruleIds.map((ruleId) => [ruleId, rules[ruleId] ?? 'off']),
        ),
      },
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, { filePath: 'src/sample.ts' })
  return {
    output: result?.output,
    ruleIds: result?.messages.map(({ ruleId }) => ruleId) ?? [],
  }
}

describe.each(presets)('unicorn 81 via $presetName', ({ preset }) => {
  // Merged by `no-adjacent-block-comments`, two one-line blocks would be
  // rewritten again by `multiline-comment-style` into a `//` group
  // padded with two empty lines: the first is off for that.
  it('should leave two one-line block comments as written', async () => {
    const { output, ruleIds } = await lintWithEntries(
      preset,
      [
        '@stylistic/multiline-comment-style',
        'unicorn/no-adjacent-block-comments',
      ],
      '/* The first remark. */\n/* The second remark. */\nexport const value = 1\n',
    )

    expect(ruleIds).toStrictEqual([])
    expect(output).toBeUndefined()
  })

  it('should report a caught error whose message is rewritten', async () => {
    const { ruleIds } = await lintWithEntries(
      preset,
      ['unicorn/no-caught-error-message-rewrite'],
      `export const load = (run: () => void): void => {
  try {
    run()
  } catch (error) {
    if (error instanceof Error) {
      error.message = \`Could not load: \${error.message}\`
    }
    throw error
  }
}
`,
    )

    expect(ruleIds).toStrictEqual(['unicorn/no-caught-error-message-rewrite'])
  })

  it('should report a numeric character reference in a string', async () => {
    const { output, ruleIds } = await lintWithEntries(
      preset,
      ['unicorn/prefer-named-character-references'],
      `export const label = 'A${NUMERIC_REFERENCES.hex}B'\n`,
    )

    expect(ruleIds).toStrictEqual(['unicorn/prefer-named-character-references'])
    expect(output).toBeUndefined()
  })

  // A split accessor pair is reported once, by the rule that owns the
  // adjacency of a getter and its setter: accessors are no overloads.
  it('should report a split accessor pair once', async () => {
    const { ruleIds } = await lintWithEntries(
      preset,
      [
        '@typescript-eslint/adjacent-overload-signatures',
        'grouped-accessor-pairs',
      ],
      `export class Box {
  public get size(): number {
    return 1
  }

  public other(): void {}

  public set size(value: number) {}
}
`,
    )

    expect(ruleIds).toStrictEqual(['grouped-accessor-pairs'])
  })

  it('should report a push that spreads an empty fallback', async () => {
    const { ruleIds } = await lintWithEntries(
      preset,
      ['unicorn/no-useless-spread'],
      `export const build = (isEnabled: boolean, first: string): string[] => {
  const items: string[] = []
  items.sort()
  items.push(...(isEnabled ? [first] : []))
  return items
}
`,
    )

    expect(ruleIds).toStrictEqual(['unicorn/no-useless-spread'])
  })
})

// The two DOM rules moved from the app preset to the shared table in
// 7.0.0, for the reason `no-alert` is there: homey-kit's webview sources
// compile under `lib: DOM` in a library-preset repo. The one that has
// only JSX and HTML visitors stays in the HTML block.
// The two ternary rules split one policy by syntactic domain —
// `unicorn/prefer-continue` asks for an early guard in a loop and
// writes it. In a nested loop `unicorn/no-break-in-nested-loop` reports
// that guard once `checkContinue` is on, and `no-labels` refuses the
// label it accepts: two rules of one table, one writing what the other
// reports. The table's own entries run here over the block form of a
// guard: fixed, it reports nothing, and a `break` at the same place
// still does.
const nestedLoop = (
  body: string,
): string => `export const run = (groups, validate, save) => {
  for (const group of groups) {
    for (const item of group) {
${body}
    }
  }
}
`

const lintNestedLoop = async (
  preset: typeof appPreset,
  body: string,
): Promise<{ output: string | undefined; ruleIds: (string | null)[] }> => {
  const {
    'no-labels': labels,
    'unicorn/no-break-in-nested-loop': nestedBreak,
  } = mainRulesOf(preset)
  const eslint = new ESLint({
    fix: true,
    overrideConfig: [
      {
        files: ['**/*.ts'],
        languageOptions: { parser },
        plugins: { unicorn },
        rules: {
          'no-labels': labels,
          'unicorn/no-break-in-nested-loop': nestedBreak,
          'unicorn/prefer-continue': 'error',
        },
      },
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(nestedLoop(body), {
    filePath: 'src/loops.ts',
  })
  return {
    output: result?.output,
    ruleIds: result?.messages.map(({ ruleId }) => ruleId) ?? [],
  }
}

describe.each(presets)(
  'guards in nested loops via $presetName',
  ({ files, preset }) => {
    // The run below states the rule bare, which is what the preset
    // does: live, and at the plugin's own options.
    it('should run prefer-continue as the plugin ships it', async () => {
      const [file = ''] = files
      const rules = await resolveRules(preset, file)

      expect(severityOf(rules['unicorn/prefer-continue'])).toBe(2)
      expect(mainRulesOf(preset)).not.toHaveProperty('unicorn/prefer-continue')
    })

    it('should accept the guard prefer-continue writes', async () => {
      const { output, ruleIds } = await lintNestedLoop(
        preset,
        `      if (item.isValid) {
        validate(item)
        save(item)
      }`,
      )

      expect(output).toContain('continue')
      expect(ruleIds).toStrictEqual([])
    })

    it('should still report a break', async () => {
      const { ruleIds } = await lintNestedLoop(
        preset,
        `      if (!item.isValid) {
        break
      }
      save(item)`,
      )

      expect(ruleIds).toStrictEqual(['unicorn/no-break-in-nested-loop'])
    })
  },
)

// A promise settles once: a second `resolve` or `reject` does nothing,
// and what it carried is lost without a word. unicorn's recommended set
// holds that practice, which is why `eslint-plugin-promise` stays out
// (CLAUDE.md, Plugin triage). The owner has to run in both presets, and
// to read the shape that matters: a branch that rejects and forgets to
// return.
const SETTLED_TWICE = 'unicorn/no-multiple-promise-resolver-calls'

const lintExecutor = async (
  afterReject: string,
): Promise<(string | null)[]> => {
  const eslint = new ESLint({
    overrideConfig: [
      {
        files: ['**/*.ts'],
        languageOptions: { parser },
        plugins: { unicorn },
        rules: { [SETTLED_TWICE]: 'error' },
      },
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    `export const read = (load) =>
  new Promise((resolve, reject) => {
    load((error, value) => {
      if (error) {
        reject(error)${afterReject}
      }
      resolve(value)
    })
  })
`,
    { filePath: 'src/read.ts' },
  )
  return result?.messages.map(({ ruleId }) => ruleId) ?? []
}

describe('a promise settled twice', () => {
  it.each(presets)(
    'should be held at error via $presetName',
    async ({ files, preset }) => {
      const [file = ''] = files
      const rules = await resolveRules(preset, file)

      expect(severityOf(rules[SETTLED_TWICE])).toBe(2)
    },
  )

  it('should be reported when a rejecting branch falls through', async () => {
    await expect(lintExecutor('')).resolves.toStrictEqual([SETTLED_TWICE])
  })

  it('should not be reported when that branch returns', async () => {
    await expect(lintExecutor('\n        return')).resolves.toStrictEqual([])
  })
})

// `prefer-ternary` turns `if`/`else` statements into ternaries,
// `prefer-minimal-ternary` moves existing ternaries into their varying
// part — and the author gives their shape options the same meaning. The
// table states the options once; this pins both rules to that one object,
// so a drift (an `if`/`else` allowed to keep a shape its ternary twin
// would be reduced to) fails here rather than in a consumer's review.
describe.each(presets)(
  'the ternary shape policy via $presetName',
  ({ preset }) => {
    it('should give both ternary rules the same shape options', () => {
      const rules = mainRulesOf(preset)
      const [, minimalShape] = asArray(
        rules['unicorn/prefer-minimal-ternary'],
        'unicorn/prefer-minimal-ternary',
      )
      const [, mode, ternaryShape] = asArray(
        rules['unicorn/prefer-ternary'],
        'unicorn/prefer-ternary',
      )

      expect(mode).toBe('always')
      expect(ternaryShape).toStrictEqual(minimalShape)
      expect(minimalShape).toStrictEqual({ checkVaryingBase: true })
    })
  },
)

describe.each(presets)('the DOM rules via $presetName', ({ preset }) => {
  it('should carry the DOM rules in the main table', () => {
    const rules = mainRulesOf(preset)

    expect(rules['unicorn/no-unsafe-dom-html']).toBe('error')
    expect(rules['unicorn/require-post-message-target-origin']).toBe('error')
    expect(rules['unicorn/no-invalid-file-input-accept']).toBeUndefined()
  })
})

// The package.json block alone, its extended plugin presets included:
// `defineConfig` lands them as siblings whose `files` AND the plugin's
// own glob with the block's (`[['**/package.json', '**/package.json']]`),
// hence the flatten.
const packageJsonBlocksOf = (preset: typeof appPreset): Config[] =>
  preset.filter(
    (entry) => entry.files?.flat().includes('**/package.json') === true,
  )

// The fields `restrict-private-properties` refuses on a private package,
// plus the `exports` map a Homey app never has.
const PUBLISHED_ONLY_FIELDS = new Set(['exports', 'files', 'publishConfig'])

// This repository's own manifest, which the library preset it dogfoods
// accepts as is, turned into a private Homey app's: the two clean
// baselines below, so a mutation can only raise its own message.
const appManifest: Record<string, unknown> = {
  ...Object.fromEntries(
    Object.entries(packageJson).filter(
      ([key]) => !PUBLISHED_ONLY_FIELDS.has(key),
    ),
  ),
  name: 'com.melcloud',
  private: true,
}

// A real `--fix` run: `name` is read back from the fixed text, so a fixer
// that renames shows as the new name with its report gone, and one that
// is withheld shows as the old name with its report standing.
const lintManifest = async (
  preset: typeof appPreset,
  manifest: Record<string, unknown>,
): Promise<{ name: unknown; ruleIds: (string | null)[] }> => {
  const text = `${JSON.stringify(manifest, null, 2)}\n`
  const eslint = new ESLint({
    fix: true,
    overrideConfig: packageJsonBlocksOf(preset),
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(text, { filePath: 'package.json' })
  return {
    name: asRecord(JSON.parse(result?.output ?? text), 'the fixed manifest')
      .name,
    ruleIds: result?.messages.map(({ ruleId }) => ruleId) ?? [],
  }
}

// `prefer-scoped-name` is split on the publication fact: the libraries
// publish to GitHub Packages, which accepts only the owner's scope, so
// the library preset imposes it (`preferred`) — and its fixer renames a
// private manifest only, never a published one; a Homey app is never
// published and is named after its repository, so the app preset
// imposes nothing (`allowed`) and only a foreign scope is reported.
describe('package.json scope guards', () => {
  it('should accept this repository manifest as a library', async () => {
    await expect(
      lintManifest(libraryPreset, packageJson),
    ).resolves.toStrictEqual({ name: '@olivierzal/configs', ruleIds: [] })
  })

  it('should report an unscoped published name without renaming it', async () => {
    await expect(
      lintManifest(libraryPreset, { ...packageJson, name: 'configs' }),
    ).resolves.toStrictEqual({
      name: 'configs',
      ruleIds: ['package-json/prefer-scoped-name'],
    })
  })

  it('should rename a private library manifest into the scope', async () => {
    await expect(
      lintManifest(libraryPreset, {
        ...packageJson,
        name: 'configs',
        private: true,
      }),
    ).resolves.toStrictEqual({ name: '@olivierzal/configs', ruleIds: [] })
  })

  it('should accept an unscoped private app name', async () => {
    await expect(lintManifest(appPreset, appManifest)).resolves.toStrictEqual({
      name: 'com.melcloud',
      ruleIds: [],
    })
  })

  it('should report a foreign scope on an app without renaming it', async () => {
    await expect(
      lintManifest(appPreset, { ...appManifest, name: '@other/com.melcloud' }),
    ).resolves.toStrictEqual({
      name: '@other/com.melcloud',
      ruleIds: ['package-json/prefer-scoped-name'],
    })
  })
})

// `require-override-restrictions` guards both families alike: an
// `overrides` selector without a version range pins the transitive for
// every dependent version, which is the workaround shape the dependency
// doctrine refuses; a range-restricted selector passes.
describe.each([
  { manifest: appManifest, preset: appPreset, presetName: 'homeyApp' },
  { manifest: packageJson, preset: libraryPreset, presetName: 'library' },
])('override restrictions via $presetName', ({ manifest, preset }) => {
  it('should report an override selector without a version range', async () => {
    await expect(
      lintManifest(preset, { ...manifest, overrides: { foo: '1.2.3' } }),
    ).resolves.toStrictEqual({
      name: manifest.name,
      ruleIds: ['package-json/require-override-restrictions'],
    })
  })

  it('should accept a range-restricted override selector', async () => {
    await expect(
      lintManifest(preset, {
        ...manifest,
        overrides: { 'foo@^1.0.0': '1.2.3' },
      }),
    ).resolves.toStrictEqual({ name: manifest.name, ruleIds: [] })
  })
})

// `no-nonportable-scripts` holds every script to the three platforms
// npm runs one on, its default: what Windows lacks is reported as much
// as what cmd.exe alone reads, or what macOS and Linux run differently
// (BSD sed takes the argument after `-i` for a backup suffix, GNU sed
// for the script). Both baselines pass as they are, this repository's
// `build` purging `dist` through Node.
describe.each([
  { manifest: appManifest, preset: appPreset, presetName: 'homeyApp' },
  { manifest: packageJson, preset: libraryPreset, presetName: 'library' },
])('portable scripts via $presetName', ({ manifest, preset }) => {
  it.each([
    { script: 'rm -rf dist', where: 'on Windows' },
    { script: 'if exist dist rd /s /q dist', where: 'on macOS and Linux' },
    {
      script: "sed -i 's/0.0.0/1.0.0/' version.txt",
      where: 'between macOS and Linux',
    },
  ])('should report a script that breaks $where', async ({ script }) => {
    const { ruleIds } = await lintManifest(preset, {
      ...manifest,
      scripts: { ...asRecord(manifest.scripts, 'scripts'), stamp: script },
    })

    expect(new Set(ruleIds)).toStrictEqual(
      new Set(['package-json/no-nonportable-scripts']),
    )
  })
})

describe(library, () => {
  it('should carry no webview floor anywhere', () => {
    // Plugin objects are circular; rule maps are the floor's only home.
    const allRuleIds = libraryPreset.flatMap((entry) =>
      Object.keys(entry.rules ?? {}),
    )

    expect(allRuleIds).not.toContain('no-restricted-properties')
    expect(allRuleIds).not.toContain('import-x/no-nodejs-modules')
    expect(allRuleIds.some((ruleId) => ruleId.startsWith('es-x/'))).toBe(false)
  })

  it('should route the polyfill through the sanctioned entry point', () => {
    const rules = mainRulesOf(libraryPreset)

    expect(JSON.stringify(rules['no-restricted-imports'])).toContain(
      'temporal-polyfill',
    )
  })

  it('should splice the wire naming entry into the convention', () => {
    const rules = mainRulesOf(libraryPreset)

    expect(
      JSON.stringify(rules['@typescript-eslint/naming-convention']),
    ).toContain('__brand')
  })

  it('should pin the main rule inventory', () => {
    expect(
      Object.keys(mainRulesOf(libraryPreset)).toSorted((first, second) =>
        first.localeCompare(second),
      ),
    ).toMatchSnapshot()
  })
})

// A real end-to-end run over an on-disk fixture: nothing short of it
// proves the whole chain (glob match, typed parser, default-project or
// fixture-tsconfig type info). Each fixture's failing twin is the
// mutation guard — a broken link in the chain reports zero messages
// and fails here.
const lintFixture = async (
  preset: typeof appPreset,
  fixturePath: string,
  file: string,
): Promise<(string | null)[]> => {
  const cwd = fileURLToPath(
    new URL(`../fixtures/${fixturePath}/`, import.meta.url),
  )
  const eslint = new ESLint({
    cwd,
    overrideConfig: [
      ...preset,
      // The `allowDefaultProject` globs resolve against
      // `tsconfigRootDir`, which defaults to the node process cwd —
      // the repo root for a consumer's lint run, pinned to the
      // fixture here. The spread restates the preset's parser options
      // rather than leaning on flat-config merge semantics.
      {
        languageOptions: {
          parserOptions: {
            ...mainLanguageOptions.parserOptions,
            tsconfigRootDir: cwd,
          },
        },
        // The one rule that reads a project rather than a file, and it
        // takes the project from the node process cwd as well, which no
        // option moves: this repository, whatever fixture is linted. Its
        // own run starts a process in a project of its own (`modules
        // nothing imports` below).
        rules: { 'import-x/no-unused-modules': 'off' },
      },
    ],
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles([file])
  return results.flatMap(({ messages }) => messages.map(({ ruleId }) => ruleId))
}

// Real lint runs through the fixture project: the es-x iterator rules
// report only what type information proves to be an iterator, so the
// array `.map` on `Object.entries` stays legal (or the floor rejects the
// idiom it exists to allow), and only a run shows the `v` flag reported
// ONCE — by `require-unicode-regexp`, es-x's twin being off — and a
// feature the iOS 16.4 WebKit ships passing through an off.
describe('webview floor', () => {
  it.each([
    {
      file: 'with-resolvers.mts',
      ruleId: 'es-x/no-promise-withresolvers',
      shape: '`Promise.withResolvers()`',
    },
    {
      file: 'group-by.mts',
      ruleId: 'es-x/no-object-groupby',
      shape: '`Object.groupBy()`',
    },
    {
      file: 'iterator-helper.mts',
      ruleId: 'es-x/no-iterator-prototype-map',
      shape: 'a helper on a Map iterator',
    },
    {
      file: 'abort-any.mts',
      ruleId: 'no-restricted-properties',
      shape: '`AbortSignal.any()`',
    },
    {
      file: 'node-import.mts',
      ruleId: 'import-x/no-nodejs-modules',
      shape: 'a `node:` import',
    },
    {
      file: 'v-flag.mts',
      ruleId: 'require-unicode-regexp',
      shape: 'the `v` regex flag, once',
    },
    {
      file: 'is-error.mts',
      ruleId: 'es-x/no-error-iserror',
      shape: '`Error.isError()`, which a device-floor rule would write',
    },
  ])('should report $shape', { timeout: 60_000 }, async ({ file, ruleId }) => {
    await expect(
      lintFixture(appPreset, 'floor', `settings/${file}`),
    ).resolves.toStrictEqual([ruleId])
  })

  it.each([
    { file: 'array-map.mts', shape: 'array helpers on `Object.entries`' },
    {
      file: 'well-formed.mts',
      shape: '`String#isWellFormed`, which the iOS 16.4 WebKit ships',
    },
    {
      file: 'instanceof-error.mts',
      shape: 'an `instanceof Error`, which a device-floor rule rewrites',
    },
  ])('should leave $shape alone', { timeout: 60_000 }, async ({ file }) => {
    await expect(
      lintFixture(appPreset, 'floor', `settings/${file}`),
    ).resolves.toStrictEqual([])
  })

  // A directive suppresses the report it names, so the feature would
  // ship to the engine with nothing left to say so: in a floor file the
  // directive is the report, and the only one.
  it.each([
    { file: 'with-resolvers.mts', rule: 'an `es-x` rule' },
    { file: 'node-import.mts', rule: '`import-x/no-nodejs-modules`' },
    { file: 'abort-any.mts', rule: '`no-restricted-properties`' },
    { file: 'v-flag.mts', rule: '`require-unicode-regexp`' },
    { file: 'naming.mts', rule: 'the naming rule, as in any file' },
  ])(
    'should report a directive that switches off $rule',
    { timeout: 60_000 },
    async ({ file }) => {
      await expect(
        lintFixture(appPreset, 'floor', `settings/directive/${file}`),
      ).resolves.toStrictEqual([
        '@eslint-community/eslint-comments/no-restricted-disable',
      ])
    },
  )

  it(
    'should leave such a directive to a file off the floor',
    { timeout: 60_000 },
    async () => {
      await expect(
        lintFixture(appPreset, 'floor', 'device/directive-v-flag.mts'),
      ).resolves.toStrictEqual([])
    },
  )

  // An `/* eslint rule: "off" */` comment is no directive: it sets the
  // rule from inside the file, where the restriction never looks. It is
  // refused as a comment, in a floor file as anywhere.
  it.each([
    {
      file: 'settings/inline/with-resolvers.mts',
      what: 'a floor rule in a floor file',
    },
    { file: 'device/inline-naming.mts', what: 'the naming rule off the floor' },
  ])(
    'should report an inline configuration that switches off $what',
    { timeout: 60_000 },
    async ({ file }) => {
      await expect(
        lintFixture(appPreset, 'floor', file),
      ).resolves.toStrictEqual(['@eslint-community/eslint-comments/no-use'])
    },
  )
})

// `.claude/` is the agent sessions' own, their worktrees included: a
// checkout of the repository inside the repository. Each path under it
// comes with the same path outside it, which a preset does lint, and
// the directory is the root's: a deeper one is nobody's session.
describe.each(presets)('agent sessions via $presetName', ({ preset }) => {
  it.each([
    { file: '.claude/worktrees/x/src/index.ts', isIgnored: true },
    { file: 'worktrees/x/src/index.ts', isIgnored: false },
    { file: '.claude/settings.local.json', isIgnored: true },
    { file: 'settings.local.json', isIgnored: false },
    { file: 'packages/a/.claude/index.ts', isIgnored: false },
  ])(
    'should answer $isIgnored when asked whether $file is ignored',
    async ({ file, isIgnored }) => {
      const eslint = new ESLint({
        cwd: resolvedCwd,
        overrideConfig: preset,
        overrideConfigFile: true,
      })

      await expect(eslint.isPathIgnored(file)).resolves.toBe(isIgnored)
    },
  )
})

// The five rules that each write an API Node 24 or 26 ships run for the
// device (`DEVICE_NODE_FLOOR`) and step down in the webview floor block,
// whose engine has none of the five. The run is the floor's own fixture,
// one directory away from the block's glob.
const deviceFloorRules = [
  'unicorn/prefer-error-is-error',
  'unicorn/prefer-iterator-concat',
  'unicorn/prefer-regexp-escape',
  'unicorn/prefer-uint8array-base64',
  'unicorn/prefer-uint8array-hex',
] as const

describe('device floor', () => {
  it.each(presets)(
    'should run its five rules on a Node file via $presetName',
    { timeout: 60_000 },
    async ({ preset }) => {
      const rules = await resolveRules(preset, 'src/index.ts')

      expect(
        deviceFloorRules.map((rule) => severityOf(rules[rule])),
      ).toStrictEqual([2, 2, 2, 2, 2])
    },
  )

  it(
    'should turn the five off in a webview floor file',
    { timeout: 60_000 },
    async () => {
      const rules = await resolveRules(appPreset, 'settings/index.mts')

      expect(
        deviceFloorRules.map((rule) => severityOf(rules[rule])),
      ).toStrictEqual([0, 0, 0, 0, 0])
    },
  )

  it(
    'should report an `instanceof Error` outside the webview floor',
    { timeout: 60_000 },
    async () => {
      await expect(
        lintFixture(appPreset, 'floor', 'device/instanceof-error.mts'),
      ).resolves.toStrictEqual(['unicorn/prefer-error-is-error'])
    },
  )
})

// Zero-warning policy, made mechanical: a preset's `warn` is raised in
// the tables or the rule is off with a reason, never left as a warning
// nobody gates. Resolved from the fixture root, where the
// `allowDefaultProject` globs have a project to resolve against.
describe('zero-warning policy', () => {
  it.each(representativeCases)(
    'should resolve $file to no rule at warn via $presetName',
    { timeout: 60_000 },
    async ({ file, preset }) => {
      const rules = await resolveRules(preset, file)

      expect(warnRules(rules)).toStrictEqual([])
    },
  )
})

// What the presets RESOLVE to, file by file — the layer where an extended
// preset's value and the family table's meet.
describe.each(presets)('resolved config via $presetName', ({ preset }) => {
  // `no-this-alias` (recommended and strict) owns what unicorn's twin
  // would report twice.
  it(
    'should leave this-aliasing to the typescript-eslint owner',
    { timeout: 60_000 },
    async () => {
      const rules = await resolveRules(preset, 'src/index.ts')

      expect(severityOf(rules['@typescript-eslint/no-this-alias'])).toBe(2)
      expect(severityOf(rules['unicorn/no-this-assignment'])).toBe(0)
    },
  )

  // `prefer-regexp-exec` (stylistic-type-checked) is the one owner of exec
  // over match: unicorn 80's twin would report the common call twice.
  it(
    'should leave exec over match to the typescript-eslint owner',
    { timeout: 60_000 },
    async () => {
      const rules = await resolveRules(preset, 'src/index.ts')

      expect(severityOf(rules['@typescript-eslint/prefer-regexp-exec'])).toBe(2)
      expect(severityOf(rules['unicorn/prefer-regexp-exec'])).toBe(0)
    },
  )

  it(
    'should leave spread parentheses to the formatter',
    { timeout: 60_000 },
    async () => {
      const rules = await resolveRules(preset, 'src/index.ts')

      expect(severityOf(rules['unicorn/require-spread-parentheses'])).toBe(0)
    },
  )

  // The regexp preset sets a bare `'error'`; the family table's option
  // must survive it, which is why the preset is extended before the
  // table applies.
  it(
    'should keep the prefer-regex-literals option over the regexp preset',
    { timeout: 60_000 },
    async () => {
      const rules = await resolveRules(preset, 'src/index.ts')

      expect(rules['prefer-regex-literals']).toStrictEqual([
        2,
        { disallowRedundantWrapping: true },
      ])
    },
  )

  // The test block restates `no-shadow` to allow the destructured
  // `expect`; it must restate the whole option, `hoist: 'all'` included,
  // or the block silently loosens to the rule's default.
  it(
    'should keep hoist all in the test block',
    { timeout: 60_000 },
    async () => {
      const rules = await resolveRules(preset, 'tests/unit/x.test.ts')

      expect(rules['@typescript-eslint/no-shadow']).toStrictEqual([
        2,
        expect.objectContaining({ builtinGlobals: true, hoist: 'all' }),
      ])
    },
  )
})

describe.each(presets)(
  'root js config linting via $presetName',
  ({ preset }) => {
    it(
      'should type-lint a root js config through the default project',
      { timeout: 60_000 },
      async () => {
        await expect(
          lintFixture(preset, 'config-js/invalid', 'typedoc.config.js'),
        ).resolves.toContain('@typescript-eslint/no-floating-promises')
      },
    )

    it(
      'should keep a conforming js config clean',
      { timeout: 60_000 },
      async () => {
        await expect(
          lintFixture(preset, 'config-js/valid', 'typedoc.config.js'),
        ).resolves.toStrictEqual([])
      },
    )
  },
)

// The import rules resolve through `eslint-import-resolver-typescript`,
// which no file names: `importXConfigs.typescript` sets
// `settings['import-x/resolver']` to `{ typescript: true }` and import-x
// loads the package from that name. A `.js` specifier standing for a
// `.ts` neighbour — the `nodenext` form the libraries write — is what
// the node fallback cannot follow, so the resolving half fails without
// the package (every import then reports a resolve error) and the
// missing-module half proves the rule still reports through it. The
// resolving half demands a fully clean run rather than the absence of
// one rule: a parse failure or a misnamed path reports no rule either.
// The app family writes the real extension instead
// (`rewriteRelativeImportExtensions`), and until import-x 4.18 the app
// preset's `import-x/extensions` reported the `.js` stand-in, naming the
// `.ts` the resolver reached; 4.18 reads an extension alias as the
// extension written (`./target.js` for `target.ts` is TypeScript's own
// ESM spelling), so the stand-in lints clean under both presets, and
// the clean run alone is the proof — the resolving half reports
// `import-x/no-unresolved` on every import without the package.
describe('import resolution', () => {
  it.each([
    {
      file: 'resolved.ts',
      preset: libraryPreset,
      presetName: 'library',
      reports: [],
    },
    {
      file: 'resolved-app.ts',
      preset: appPreset,
      presetName: 'homeyApp',
      reports: [],
    },
    {
      file: 'resolved.ts',
      preset: appPreset,
      presetName: 'homeyApp',
      reports: [],
    },
  ])(
    'should resolve $file to its ts neighbour via $presetName',
    { timeout: 60_000 },
    async ({ file, preset, reports }) => {
      await expect(
        lintFixture(preset, 'resolver', file),
      ).resolves.toStrictEqual(reports)
    },
  )

  it.each(presets)(
    'should still report a module that exists under no extension via $presetName',
    { timeout: 60_000 },
    async ({ preset }) => {
      await expect(
        lintFixture(preset, 'resolver', 'unresolved.ts'),
      ).resolves.toContain('import-x/no-unresolved')
    },
  )
})

// `import-x/no-unused-modules` is the one rule that reads a project
// rather than a file: it lists the files under the node process cwd and
// holds each to two premises, that a module exports and that another
// module of the project imports what it exports. The presets name the
// files neither premise holds for, and only a project of its own shows
// the split, linted the way a consumer lints: a process started at its
// root, whose config calls the preset. The project has no `scripts`
// directory, as an app has none, and the run completes all the same:
// the rule stops on a pattern that matches no file.
const unusedModulesRule = 'import-x/no-unused-modules'

const loadedByPath =
  '{*.config.{js,mjs,mts,ts},tests/**/*.test.ts,tests/types/**/*.ts,**/*.d.ts,scripts/**}'

const unusedModulesProject = fileURLToPath(
  new URL('../fixtures/unused-modules/', import.meta.url),
)

const unusedModulesReportsOf = (result: unknown): string[] => {
  const { filePath, messages } = asRecord(result, 'a lint result')
  const file = path.relative(
    unusedModulesProject,
    asString(filePath, 'filePath'),
  )
  return asArray(messages, 'messages')
    .map((message) => asRecord(message, 'a message'))
    .filter(({ ruleId }) => ruleId === unusedModulesRule)
    .map(({ message }) => `${file}: ${asString(message, 'message')}`)
}

const lintUnusedModulesProject = (): string[] => {
  const { stderr, stdout } = spawnSync(
    process.execPath,
    [
      path.join(repoRoot, 'node_modules/eslint/bin/eslint.js'),
      '.',
      '--format',
      'json',
    ],
    { cwd: unusedModulesProject, encoding: 'utf8' },
  )
  // A run that stops prints no results: say why instead of failing on
  // the parse.
  if (stdout === '') {
    throw new Error(stderr)
  }
  return asArray(JSON.parse(stdout), 'the lint results')
    .flatMap((result) => unusedModulesReportsOf(result))
    .toSorted((first, second) => first.localeCompare(second, 'en'))
}

describe('modules nothing imports', () => {
  // Left alone: `src/index.ts`, which the manifest publishes, the two
  // root configs, the ambient declaration, the test file, the
  // compile-time guard under `tests/types`, and `tests/stand-in.ts`,
  // which the project's config names. Each exports nothing, or nothing a
  // module imports. What is reported is a module like any other, the
  // test helper as much as the source.
  it(
    'should hold a project to both premises, what is loaded by its path apart',
    { timeout: 60_000 },
    () => {
      expect(lintUnusedModulesProject()).toStrictEqual([
        "src/internal.ts: exported declaration 'unused' not used within other modules",
        'src/orphan.ts: No exports found',
        "tests/helpers.ts: exported declaration 'spare' not used within other modules",
      ])
    },
  )

  it('should name what the SDK loader takes by its path, then what an app adds', () => {
    const rules = mainRulesOf(
      homeyApp({
        bundledSourceGlobs: ['settings/**'],
        defaultExportFiles: ['api.mts', 'app.mts'],
        entryPointFiles: ['tests/setup.ts'],
        jsdocFiles: ['lib/**/*.mts'],
        webviewFloorFiles: ['settings/**/*.mts'],
      }),
    )

    expect(rules[unusedModulesRule]).toStrictEqual([
      'error',
      {
        ignoreExports: [loadedByPath, 'api.mts', 'app.mts', 'tests/setup.ts'],
        missingExports: true,
        unusedExports: true,
      },
    ])
  })

  // The suite runs from this repository's root, so the manifest the
  // preset reads is this package's own: five modules published, the
  // tsconfig bases and the manifest itself passed over.
  it('should name what the manifest publishes, then what a library adds', () => {
    const rules = mainRulesOf(
      library({ entryPointFiles: ['tests/stand-in.ts'] }),
    )

    expect(rules[unusedModulesRule]).toStrictEqual([
      'error',
      {
        ignoreExports: [
          loadedByPath,
          'src/eslint/index.ts',
          'src/prettier/index.ts',
          'src/typedoc/index.ts',
          'src/vitest/coverage.ts',
          'src/vitest/swc.ts',
          'tests/stand-in.ts',
        ],
        missingExports: true,
        unusedExports: true,
      },
    ])
  })
})

describe(publishedEntryPoints, () => {
  it.each([
    {
      manifest: { exports: './dist/index.js' },
      modules: ['src/index.ts'],
      shape: 'a map that is one target',
    },
    {
      manifest: {
        exports: {
          '.': { default: './dist/index.js', types: './dist/index.d.ts' },
          './classic': {
            import: {
              default: './dist/classic/index.js',
              types: './dist/classic/index.d.ts',
            },
          },
        },
      },
      modules: ['src/index.ts', 'src/classic/index.ts'],
      shape: 'the targets under any depth of conditions',
    },
    {
      manifest: {
        exports: {
          '.': { import: './dist/index.js', require: './dist/index.js' },
        },
      },
      modules: ['src/index.ts'],
      shape: 'a module two conditions name, once',
    },
    {
      manifest: { exports: { './types': { types: './dist/types.d.ts' } } },
      modules: ['src/types.ts'],
      shape: 'a module published for its types alone',
    },
    {
      manifest: {
        exports: {
          './internal/*': null,
          './package.json': './package.json',
          './tsconfig/app': './tsconfig-bases/app.json',
        },
      },
      modules: [],
      shape: 'no target outside the build, nor a closed subpath',
    },
    { manifest: { name: 'unpublished' }, modules: [], shape: 'no map' },
  ])('should read $shape', ({ manifest, modules }) => {
    expect(publishedEntryPoints(manifest)).toStrictEqual(modules)
  })
})

// `prefer-ternary` at the preset's `always` is pinned by what it DOES:
// a guard clause that selects a value is reported whether the value
// spans lines or not, and the readability boundary the setting relies
// on holds — a guard whose fall-through already holds a ternary is
// left alone rather than nested.
describe.each(presets)(
  'prefer-ternary at the preset default via $presetName',
  ({ preset }) => {
    it.each([
      { file: 'guard.ts', shape: 'a guard clause with a multi-line value' },
      { file: 'one-line.ts', shape: 'a one-line if/else' },
    ])('should report $shape', { timeout: 60_000 }, async ({ file }) => {
      await expect(lintFixture(preset, 'ternary', file)).resolves.toContain(
        'unicorn/prefer-ternary',
      )
    })

    it(
      'should leave a guard alone when merging would nest ternaries',
      { timeout: 60_000 },
      async () => {
        await expect(
          lintFixture(preset, 'ternary', 'nested.ts'),
        ).resolves.not.toContain('unicorn/prefer-ternary')
      },
    )
  },
)

const namingRule = '@typescript-eslint/naming-convention'

describe('strict naming core', () => {
  it(
    'should accept capability-shaped keys under homeyApp only',
    { timeout: 60_000 },
    async () => {
      await expect(
        lintFixture(appPreset, 'naming', 'capability.ts'),
      ).resolves.not.toContain(namingRule)
      await expect(
        lintFixture(libraryPreset, 'naming', 'capability.ts'),
      ).resolves.toContain(namingRule)
    },
  )

  it.each(presets)(
    'should reject mixed-case and underscore properties via $presetName',
    { timeout: 60_000 },
    async ({ preset }) => {
      await expect(
        lintFixture(preset, 'naming', 'strict-property.ts'),
      ).resolves.toContain(namingRule)
      await expect(
        lintFixture(preset, 'naming', 'underscore-property.ts'),
      ).resolves.toContain(namingRule)
    },
  )

  // Config files hold the core. The library preset adds the one
  // tool-imposed shape — typedoc keys its maps by exported symbol names
  // and rendered labels, so the PascalCase `GitHub` passes there — and
  // the app preset, where typedoc never runs, keeps the bare core, so
  // the same key reports. A `Legacy_key` of ours reports under both.
  it.each([
    {
      expected: [namingRule, namingRule],
      preset: appPreset,
      presetName: 'homeyApp',
    },
    { expected: [namingRule], preset: libraryPreset, presetName: 'library' },
  ])(
    'should hold config keys to the core, typedoc names excepted in a library, via $presetName',
    { timeout: 60_000 },
    async ({ expected, preset }) => {
      await expect(
        lintFixture(preset, 'config-js/naming', 'typedoc.config.js'),
      ).resolves.toStrictEqual(expected)
    },
  )
})

// Both fixtures carry the same `Legacy_key`: one stands where the wire
// vocabulary is declared, the other anywhere else. Narrowing must move
// the second from accepted to rejected, or the option is decorative.
const wireEntries = [
  {
    filter: { match: true, regex: '^Legacy_key$' },
    format: null,
    selector: 'objectLiteralProperty',
  },
]

describe('scoped wire vocabulary', () => {
  it.each([
    { build: homeyAppWith, presetName: 'homeyApp' },
    { build: libraryWith, presetName: 'library' },
  ])(
    'should leave $presetName untouched when no files are named',
    ({ build }) => {
      const repoWide = build(wireEntries)

      expect(build(wireEntries, [])).toHaveLength(repoWide.length)
      expect(build(wireEntries, ['wire-property.ts'])).toHaveLength(
        repoWide.length + 1,
      )
    },
  )

  it.each([
    { build: homeyAppWith, presetName: 'homeyApp' },
    { build: libraryWith, presetName: 'library' },
  ])(
    'should confine the $presetName wire vocabulary to its own files',
    { timeout: 60_000 },
    async ({ build }) => {
      const repoWide = build(wireEntries)
      const scoped = build(wireEntries, ['wire-property.ts'])

      await expect(
        lintFixture(repoWide, 'naming', 'strict-property.ts'),
      ).resolves.not.toContain(namingRule)

      await expect(
        lintFixture(scoped, 'naming', 'wire-property.ts'),
      ).resolves.not.toContain(namingRule)

      await expect(
        lintFixture(scoped, 'naming', 'strict-property.ts'),
      ).resolves.toContain(namingRule)
    },
  )
})
