// The Homey-app family preset: everything the three apps share. Each
// app's overlay keeps only its documented verdicts (the ignores of its
// own outputs, `'off'` ledgers) and the globs below that genuinely
// differ per app.
import type { Linter } from 'eslint'
import { type Config, defineConfig } from 'eslint/config'
import { globs as tsGlobs } from 'typescript-eslint'
import css from '@eslint/css'
import html from '@html-eslint/eslint-plugin'
import stylistic from '@stylistic/eslint-plugin'
import cssicorn from 'eslint-cssicorn'
import esx from 'eslint-plugin-es-x'
import perfectionist from 'eslint-plugin-perfectionist'
import unicorn from 'eslint-plugin-unicorn'

import {
  type ConfigWithExtends,
  type NamingConventionOptions,
  type TemplateExpressionAllowEntry,
  agentSessionsIgnore,
  configFileGlob,
  configJsBlock,
  configTsBlock,
  expiringTodoComments,
  jsdocBlock,
  jsonBlock,
  linterOptionsBlock,
  mainExtends,
  mainLanguageOptions,
  markdownBlock,
  packageJsonBlock,
  perfectionistSettings,
  restrictedDisables,
  sharedClassGroups,
  sharedClassGroupsTail,
  sharedMainRules,
  testNamingRules,
  testsBlock,
  wireNamingBlock,
  yamlBlock,
} from './shared.ts'

/**
 * What one Homey app states of itself to the app preset: its globs
 * and its documented exceptions. The family policy is the preset's.
 */
export interface HomeyAppOptions {
  // Sources bundled by esbuild, whose imports may live in
  // devDependencies (e.g. `settings/**`, `widgets/**`).
  readonly bundledSourceGlobs: readonly string[]
  // Files allowed (and required) to default-export for the Homey SDK
  // loader (`api.mts`, `app.mts`, driver classes).
  readonly defaultExportFiles: readonly string[]
  // Files that carry API documentation.
  readonly jsdocFiles: readonly string[]
  // Sources that run in the phone webview and carry the es2023 floor.
  readonly webviewFloorFiles: readonly string[]
  // Files something other than a module of the repository loads by its
  // path, beyond the family's conventions and the SDK loader's files
  // above (a setup file the test runner is pointed at).
  readonly entryPointFiles?: readonly string[]
  // Import sources kept in namespace form, as
  // `import-x/avoid-namespace-import`'s `allowList` takes them: a
  // dependency's documented consumption (the two melcloud-api dialect
  // entries), never a convenience — the shared table states the verdict.
  readonly namespaceImportAllow?: readonly string[]
  readonly templateExpressionAllow?: readonly TemplateExpressionAllowEntry[]
  // App-side wire vocabulary — converters and webview report readers
  // speak the device wire; entries stay filter-scoped per app.
  readonly wireNamingEntries?: readonly unknown[]
  // Where that vocabulary is allowed to appear. Left out, it applies
  // app-wide, so a name of ours in the same shape passes unnoticed;
  // listed, the strict core holds everywhere else. Tests keep the wire
  // entries either way — doubles mirror payloads verbatim.
  readonly wireNamingFiles?: readonly string[]
}

// Capability handlers and the `__` translation key use wire-imposed
// names.
const homeyNamingEntries = [
  {
    format: null,
    modifiers: ['requiresQuotes'],
    selector: 'objectLiteralMethod',
  },
  {
    filter: { match: true, regex: '_' },
    format: null,
    selector: 'objectLiteralMethod',
  },
  {
    filter: { match: true, regex: '^__$' },
    format: null,
    selector: 'objectLiteralProperty',
  },
  // Exempts a SHAPE rather than a single origin: multi-segment
  // snake_case keys. Two realities impose it on a Homey app, neither
  // ours to rename — capability ids (`measure_temperature`,
  // `fan_speed`) and the snake_case wire vocabularies devices speak
  // (`on_off`, `derog_time`). Single-segment ids (`onoff`) already
  // pass the strict camelCase core, and dotted sub-capability keys
  // ride the requiresQuotes skip.
  {
    filter: { match: true, regex: '^[a-z0-9]+(_[a-z0-9]+)+$' },
    format: null,
    selector: ['objectLiteralProperty', 'typeProperty'],
  },
]

const lifecycleHooks = [
  'onInit',
  'onPair',
  'onRepair',
  'onSettings',
  'onDeleted',
  'onUninit',
]

const lifecycleGroupName = (hook: string): string =>
  `homey-lifecycle-${hook.slice(2).toLowerCase()}`

// The five rules the shared table runs for the DEVICE's Node each
// write an API the page's engine lacks: browser-compat-data 8.1.14
// (read 2026-12-23) dates `RegExp.escape` and the `Uint8Array` codecs
// to Safari 18.2, `Iterator.concat` to 26.4, and `Error.isError` to no
// release yet. The floor's edition table refuses what they would write,
// so the floor block turns them off, the one place the two floors meet.
const deviceFloorStepDown: NonNullable<Config['rules']> = {
  'unicorn/prefer-error-is-error': 'off',
  'unicorn/prefer-iterator-concat': 'off',
  'unicorn/prefer-regexp-escape': 'off',
  'unicorn/prefer-uint8array-base64': 'off',
  'unicorn/prefer-uint8array-hex': 'off',
}

// What no directive switches off in a floor file: the floor's own
// rules, every `es-x` one and the three the block sets beside them,
// after the main block's entries, restated because a block's option
// replaces the one it meets. A name without a slash holds for any
// plugin's rule of that name. The set is for the day the two lists
// share an entry: the rule's schema refuses a duplicate, and ESLint
// would throw on every floor file instead of reporting.
const floorRestrictedDisables: readonly string[] = [
  ...new Set([
    ...restrictedDisables,
    'es-x/*',
    'import-x/no-nodejs-modules',
    'no-restricted-properties',
    'require-unicode-regexp',
  ]),
]

/**
 * The webview runtime floor as a standalone block. Derived, not
 * preventive: the Homey mobile app requires iOS 16.4 or later — the App
 * Store minimum, re-attested 2026-09-27 on Homey 10.1.1 of 2026-09-02
 * through both the store page and the iTunes Lookup API — and a Homey
 * app only ever gets the system WebKit, so the worst legitimate engine
 * is iOS 16.4's. iOS 16 is the ceiling of the iPhone 8, 8 Plus and X,
 * under about one per cent of devices per TelemetryDeck and Statista
 * (2026-06 to 2026-08); recorded as context only — the floor stays
 * derived, not statistical. Android never binds it, its System WebView
 * being evergreen.
 *
 * The detection is `eslint-plugin-es-x`'s `restrict-to-es2023`, the
 * maintained edition table, in place of the hand selectors that named
 * three features and missed a fourth: `Promise.withResolvers` (Safari
 * 17.4) was named in this very comment and banned nowhere until 7.0.0.
 * The floor is an ENGINE, not an edition, so the edition table is
 * corrected by browser-compat-data (6.1.5, read 2026-09-27) in both
 * directions. Five rules above es2023 are turned OFF because the iOS
 * 16.4 WebKit ships the feature — `String#isWellFormed` and
 * `toWellFormed`, `Atomics.waitAsync`, resizable and growable
 * `ArrayBuffer`s (es2024; `ArrayBuffer#transfer`, 17.4, stays banned by
 * its own rule) and `Array.fromAsync` (es2026 in es-x's table) — and
 * one Web API es-x cannot see is banned by hand:
 * `AbortSignal.any`, 17.4. The `v` regex flag is refused once, by
 * `require-unicode-regexp` at `u` — the global config demands `v`, the
 * floor steps the requirement down, it does not drop it — with es-x's
 * `no-regexp-v-flag` off as its twin; under a sub-es2024 esbuild target
 * a `v` literal ships as a `new RegExp` call, so an escapee throws at
 * runtime inside the feature that runs it rather than at parse, and
 * only the core rule reaches that `new RegExp(x, 'v')` spelling.
 * Without type information the iterator-helper rules report only what
 * they can prove is an iterator; the presets' project service gives
 * them the types. `import-x/no-nodejs-modules` rides along: nothing
 * that runs in the webview imports `node:*`, and in the two libraries'
 * floor files — where no bundler stands between the source and the
 * browser — the lint is the only guard (the apps' bundle would fail
 * anyway). Zero sites in every perimeter (2026-09-27).
 *
 * A directive that names a floor rule is itself the report in a floor
 * file (`no-restricted-disable`, 10.3.0): it would suppress the one
 * report that says a feature ships to the engine the floor is derived
 * from. An inline configuration comment would do the same without
 * being a directive: the main table refuses those in every file
 * (`no-use`). What no lint closes is a directive that names the guard
 * itself beside the rule, which is review's to refuse. No comment of
 * the family did any of it when this landed (2026-12-23).
 *
 * The tsconfig `lib` cannot express this (one project, two runtimes),
 * so the constraint lives here. Exported for consumers that need the
 * floor without the full app preset (a library shipping webview-bundled
 * sources). es2024 becomes derivable when the App Store minimum reaches
 * 17.4 — homey-kit's `ios-floor-watch.yml` records the value, and the
 * CSS block's Baseline year moves with it.
 * @param files - Globs of the sources that run in the phone webview.
 * @returns The config block carrying the floor; it carries `extends`, so
 * it is consumed inside `defineConfig([...])`.
 */
export const webviewFloorBlock = (
  files: readonly string[],
): ConfigWithExtends => ({
  extends: [esx.configs['flat/restrict-to-es2023']],
  files: [...files],
  rules: {
    // A directive that names one of these is the report (the list).
    '@eslint-community/eslint-comments/no-restricted-disable': [
      'error',
      ...floorRestrictedDisables,
    ],
    // BCD 6.1.5 (2026-09-27): shipped by Safari iOS 16.4, the floor's
    // own engine — the edition table says es2026 for `Array.fromAsync`
    // and es2024 for the four other offs, the engine says yes to all.
    'es-x/no-array-fromasync': 'off',
    'es-x/no-atomics-waitasync': 'off',
    // Owned by `require-unicode-regexp` below: one report per literal,
    // and only the core rule reaches `new RegExp(x, 'v')`.
    'es-x/no-regexp-v-flag': 'off',
    'es-x/no-resizable-and-growable-arraybuffers': 'off',
    'es-x/no-string-prototype-iswellformed': 'off',
    'es-x/no-string-prototype-towellformed': 'off',
    // Nothing that runs in the webview imports Node (see the docstring).
    'import-x/no-nodejs-modules': 'error',
    // `es-x` is ES-only and cannot see Web APIs: the one the floor
    // excludes is banned by hand.
    'no-restricted-properties': [
      'error',
      {
        message:
          'Web API above the derived floor: AbortSignal.any() is Safari iOS 17.4 (caniuse, read 2026-09-27), the iOS 16.4 WebKit throws. Compose the signals by hand (listener + AbortSignal.timeout, both Safari 16).',
        object: 'AbortSignal',
        property: 'any',
      },
    ],
    // The global config requires the `v` regex flag; the floor caps
    // webview code at `u` (es2024, above the derived floor), so the
    // requirement steps down here, it does not disappear.
    'require-unicode-regexp': ['error', { requireFlag: 'u' }],
    ...deviceFloorStepDown,
  },
})

// Every rule turned off below is owned by Prettier (formatter formats,
// linter lints) — the family rule for every other language, reaching
// HTML by hand: `eslint-config-prettier` runs in the two main blocks
// alone, and the ten `html/` rules it lists since 10.2 leave out
// `require-closing-tags`, which the ` />` Prettier writes on a void
// element violates. Each off here is LIVE — `html/recommended` turns
// the rule on — and names which of two reasons retires it: REDUNDANT,
// Prettier's output already satisfies it, so keeping it only duplicates
// the formatter; or CONFLICTING, Prettier's output VIOLATES it,
// measured rather than assumed — one Prettier pass over a settings page
// that lints clean today raises 78 errors, from the four conflicting
// rules and nothing else. The REDUNDANT rules the recommended set never
// turns on (`class-spacing`, `no-extra-spacing-text`,
// `no-multiple-empty-lines`, `no-trailing-spaces`) and the two SEO
// refusals live in the refusal ledger (`refused-rules.ts`), not here: an
// `off` on a rule nothing enables validates nothing. The quality rules
// come through that same Prettier pass untouched, which is what makes
// the split safe: Prettier moves whitespace, it never invents an ARIA
// role.
const htmlBlock: ConfigWithExtends = {
  extends: ['html/recommended'],
  files: ['**/*.html'],
  language: 'html/html',
  plugins: { html, unicorn },
  rules: {
    // CONFLICTING: the rule breaks attributes onto their own lines
    // past a COUNT, Prettier keeps them inline while they fit the
    // print WIDTH.
    'html/attrs-newline': 'off',
    'html/css-no-empty-blocks': 'error',
    // REDUNDANT
    'html/element-newline': 'off',
    // Kept: Prettier never reorders `<head>` children, so no formatter
    // guarantees this one. `enforceMetaOrder` (html-eslint 0.70, off by
    // default) orders the critical `<meta>` tags among themselves too,
    // where their order is not free: a CSP `<meta>` does not apply to
    // what precedes it (CSP3), the encoding declaration has to sit
    // within the first 1024 bytes of the document, and a `<base>` comes
    // before any element whose attributes take URLs (the HTML Standard,
    // both).
    'html/head-order': ['error', { enforceMetaOrder: true }],
    'html/id-naming-convention': 'error',
    // CONFLICTING: Prettier indents HTML by two spaces where the
    // rule expects four, so every nested line fails.
    'html/indent': 'off',
    // Kept: Prettier lowercases only the element and attribute names
    // it knows — its own output keeps `onClick`, `DATA-FOO`,
    // `<MY-ELEMENT>` — so it neither guarantees nor contradicts this;
    // SVG camelCase attributes are exempt. One determinate fix.
    'html/lowercase': 'error',
    'html/max-element-depth': 'error',
    'html/no-abstract-roles': 'error',
    'html/no-accesskey-attrs': 'error',
    'html/no-aria-hidden-body': 'error',
    'html/no-aria-hidden-on-focusable': 'error',
    'html/no-duplicate-class': 'error',
    'html/no-empty-headings': 'error',
    // CONFLICTING: Prettier writes the space in `<meta … />` that
    // this rule rejects.
    'html/no-extra-spacing-tags': 'off',
    'html/no-heading-inside-button': 'error',
    'html/no-ineffective-attrs': 'error',
    'html/no-inline-styles': 'error',
    'html/no-invalid-attr-value': 'error',
    'html/no-invalid-entity': 'error',
    'html/no-invalid-role': 'error',
    'html/no-nested-interactive': 'error',
    'html/no-non-scalable-viewport': 'error',
    'html/no-positive-tabindex': 'error',
    'html/no-redundant-role': 'error',
    // Pins an incident every page documents in its boot comment: a
    // static `<script type="module">` stalls a cold webview boot and
    // blocks `onHomeyReady` (proven on-device on com.melcloud), so
    // bundles ship as classic `defer` scripts. Case-insensitive and
    // whitespace-tolerant, as the HTML spec matches script types.
    'html/no-restricted-attr-values': [
      'error',
      {
        attrPatterns: ['^type$'],
        attrValuePatterns: [String.raw`^\s*[Mm][Oo][Dd][Uu][Ll][Ee]\s*$`],
        message:
          'Module scripts stall a cold webview boot: ship bundles as classic defer scripts.',
      },
    ],
    // Inline handlers are JavaScript outside the TypeScript bundle,
    // the webview floor and the DOM rules; case-insensitive because
    // browsers read attribute names that way.
    'html/no-restricted-attrs': [
      'error',
      {
        attrPatterns: ['^[Oo][Nn][A-Za-z]+$'],
        message:
          'Inline event handlers bypass the TypeScript bundle: wire listeners from the .mts sources.',
        tagPatterns: ['.*'],
      },
    ],
    // CSS inside `<style>` reaches none of the `css/` table (Baseline
    // floor, logical properties, relative units): the element form of
    // what `no-inline-styles` closes for the attribute.
    'html/no-restricted-tags': [
      'error',
      {
        message:
          'CSS lives in .css files, where the css/ table (Baseline floor, logical properties, relative units) sees it.',
        tagPatterns: ['^style$'],
      },
    ],
    'html/no-script-style-type': 'error',
    'html/no-skip-heading-levels': 'error',
    'html/no-target-blank': 'error',
    'html/no-whitespace-only-children': 'error',
    'html/prefer-https': 'error',
    // REDUNDANT
    'html/quotes': 'off',
    // The positive half of the boot verdict above: every external
    // script (8 across the five pages) is a classic `defer` script,
    // so the head never blocks the webview boot; the `conditions`
    // clause leaves the inline boot script alone. No `value` — that
    // is what arms the fixer, which would write `defer=""` out of
    // `sort-attrs` order.
    'html/require-attrs': [
      'error',
      {
        attr: 'defer',
        conditions: [{ attr: 'src', kind: 'present' }],
        message:
          'External scripts load as classic defer scripts so the head never blocks the webview boot.',
        tag: 'script',
      },
    ],
    'html/require-button-type': 'error',
    // CONFLICTING: Prettier self-closes void elements (`<img … />`),
    // which is exactly what this rule reports. Its name suggests
    // validity, but the spec makes a trailing slash on a void element
    // meaningless, not invalid — both spellings parse to the same
    // DOM, so the rule is style, and style is Prettier's.
    'html/require-closing-tags': 'off',
    'html/require-content': 'error',
    'html/require-details-summary': 'error',
    'html/require-explicit-size': 'error',
    'html/require-form-method': 'error',
    'html/require-frame-title': 'error',
    'html/require-input-label': 'error',
    'html/require-meta-charset': 'error',
    'html/require-meta-viewport': 'error',
    // Kept: attribute ORDER reads like formatting, but Prettier
    // preserves the order it is given — no formatter enforces this, so
    // dropping it would drop the convention itself.
    'html/sort-attrs': 'error',
    'html/svg-require-viewbox': 'error',
    // Bound to the same iOS 16.4 floor as `css/use-baseline` below,
    // through the same Baseline year; the default (`widely`) is a
    // rolling 30-month window already a year past the floor. Unlike
    // the CSS rule this one has no allow-list, so a feature WebKit had
    // before the floor that Baseline dates later (`inert`: Safari
    // 15.5, dated 2023 by Firefox 112) re-enters by an
    // `eslint-disable-next-line html/use-baseline` naming the Safari
    // release, or by a per-app overlay — never by moving the year.
    'html/use-baseline': ['error', { available: 2022 }],
    // The HTML half of unicorn 77's `recommended-html`, taken rule by
    // rule (the preset itself would drag `filename-case` and
    // `name-replacements`, both ledger refusals): the four below were
    // already here; the seven that follow were measured at zero sites
    // on the family's five live pages (2026-10-12) and each names a
    // real class of mistake a settings page or a widget can carry —
    // identifier spelling that drifts between the page and its
    // script, a CSP `<meta>` whose directive the browser ignores there,
    // a form constraint a CSS query contradicts, a subresource
    // integrity hash of the wrong shape, an `http:` reference, a
    // relative URL spelled two ways, and an `eslint-disable` naming no
    // rule. Unicorn 81 adds `prefer-named-character-references` to that
    // preset: a numeric character reference names nothing (`&#xA0;`),
    // the named one says which character it is (`&nbsp;`); fixable.
    // `no-missing-local-resource` runs with one exemption, an external
    // constraint: the `index.js` each page loads (`settings/index.js`,
    // `widgets/<id>/public/index.js`, the two places Homey serves a page
    // from) is the bundle `scripts/bundle.mts` writes at build time,
    // absent from the tree a lint reads. Every other local reference of
    // a page is a committed file the rule checks, its case included,
    // which the build on a case-insensitive disk never sees (unicorn 81
    // brought `ignore`).
    'unicorn/consistent-compound-words': 'error',
    'unicorn/expiring-todo-comments': expiringTodoComments,
    'unicorn/no-abusive-eslint-disable': 'error',
    'unicorn/no-conflicting-constraints': 'error',
    'unicorn/no-empty-file': 'error',
    'unicorn/no-ineffective-csp-directives': 'error',
    'unicorn/no-invalid-file-input-accept': 'error',
    'unicorn/no-invalid-integrity': 'error',
    'unicorn/no-missing-local-resource': [
      'error',
      { ignore: ['settings/index.js', 'widgets/*/public/index.js'] },
    ],
    'unicorn/prefer-https': 'error',
    'unicorn/prefer-named-character-references': 'error',
    'unicorn/relative-url-style': 'error',
    'unicorn/text-encoding-identifier-case': 'error',
  },
}

// `eslint-cssicorn` 0.2 (2026-10-12), read on 2026-10-14 over the twelve
// app stylesheets with a probe config extending each app's own: thirty
// rules, twenty-five here, five in the refusal ledger (two more nesting
// rules the floor cannot use, `prefer-light-dark` and
// `prefer-relative-colors` as `css/use-baseline`'s twins,
// `require-selector-scope` as out of domain — a settings page owns its
// document). Twenty-one arrive at zero sites; the four with sites were
// paid by the adoption pull requests, as noted on each. 0.3 (read
// 2026-10-24 over the eighteen stylesheets the same way) adds five:
// three here, two in the ledger (`consistent-custom-property-fallbacks`
// out of domain, `prefer-subgrid` owned by `css/use-baseline` at the
// floor knob); its sharper `no-redundant-shorthand-values` found
// thirteen sites, paid by the adoptions.
const cssicornZeroThree: NonNullable<ConfigWithExtends['rules']> = {
  'cssicorn/consistent-compound-selector-order': 'error',
  'cssicorn/consistent-layer-order': 'error',
  // Off in cssicorn's own `recommended` as a matter of taste; the family
  // already sorts everything a fixer can sort, and alphabetically every
  // time (perfectionist on the scripts and JSON, Prettier's own order on
  // `package.json`), so the house order is the alphabet here too — the
  // rule's default, Concentric CSS, is a fixed list a reader must carry.
  // 47 declarations over the three settings pages, fixed by `--fix` in
  // the adoptions.
  'cssicorn/consistent-property-order': ['error', { order: 'alphabetical' }],
  'cssicorn/consistent-value-order': 'error',
  'cssicorn/no-clamped-values': 'error',
  'cssicorn/no-disabled-pinch-zoom': 'error',
  'cssicorn/no-duplicate-at-rule-definitions': 'error',
  'cssicorn/no-ineffective-keyframe-declarations': 'error',
  'cssicorn/no-ineffective-overrides': 'error',
  'cssicorn/no-ineffective-properties': 'error',
  'cssicorn/no-ineffective-selector-properties': 'error',
  'cssicorn/no-ineffective-supports-conditions': 'error',
  'cssicorn/no-ineffective-transitions': 'error',
  'cssicorn/no-invalid-property-references': 'error',
  // Off in cssicorn's own `recommended`. Animating a layout property
  // is the one CSS performance fault a page cannot see in its own
  // tests.
  'cssicorn/no-layout-animations': 'error',
  'cssicorn/no-overflow-axis-coercion': 'error',
  // 0.3: reports a `replace` track that overwrites an earlier one, in
  // the blocks that declare `animation-composition` explicitly. That
  // property is Safari 16.0, Baseline 2023, so `css/use-baseline` at
  // 2022 admits it by name first: the guard is live from that day, like
  // `require-property-descriptors`. No `@keyframes` today.
  'cssicorn/no-overridden-animation-properties': 'error',
  // One `radial-gradient()` the ATA widget wrote with a redundant
  // argument; fixable.
  'cssicorn/no-redundant-functions': 'error',
  // 0.3: a typo in an element name, or a class missing its dot, would
  // otherwise match nothing in silence; custom elements stay allowed
  // (the default), the webviews declare none. Zero sites.
  'cssicorn/no-unknown-type-selectors': 'error',
  'cssicorn/no-useless-is': 'error',
  // `aspect-ratio` is Safari 15 and `clamp()` Safari 13.1 — both inside
  // the floor, both accepted by `css/use-baseline` at 2022.
  'cssicorn/prefer-aspect-ratio': 'error',
  'cssicorn/prefer-clamp': 'error',
  'cssicorn/prefer-current-color': 'error',
  'cssicorn/prefer-existing-custom-properties': 'error',
  // `translate`/`scale`/`rotate` are Safari 14.1; five `transform`
  // declarations over two settings pages, rewritten by hand in the
  // adoptions (the rule has no fixer).
  'cssicorn/prefer-individual-transform-properties': 'error',
  // 0.3: overriding one component of a shorthand with the whole
  // shorthand resets the others; suggestion-only, and the longhand it
  // names is judged by `css/use-baseline` in turn (`transition-behavior`
  // is Safari 17.4, above the floor), so an override whose component has
  // no in-floor longhand keeps its shorthand under a reasoned disable.
  // One site (com.melcloud `styles/layout.css`), rewritten by hand in
  // the adoption.
  'cssicorn/prefer-longhand-overrides': 'error',
  'cssicorn/prefer-merged-rules': 'error',
  // Off in cssicorn's own `recommended`. The motion preference is an
  // accessibility floor, not a taste: a `transition` plays only inside
  // `@media (prefers-reduced-motion: no-preference)` (Safari 10.1).
  // Four transitions over the three settings pages, wrapped by hand in
  // the adoptions.
  'cssicorn/require-prefers-reduced-motion': 'error',
}

const cssBlock: ConfigWithExtends = {
  extends: [css.configs.recommended],
  files: ['**/*.css'],
  language: 'css/css',
  plugins: { css, cssicorn, unicorn },
  rules: {
    // `allowUnknownVariables`: the pages consume custom properties the
    // linter never sees — Homey's runtime-injected stylesheet defines
    // the `--homey-…` set and the pages only read it: 79
    // `var(--homey-…)` references across the three apps' stylesheets
    // (com.melcloud 65, com.heatzy 4, com.melcloud.extension 10;
    // counted 2026-09-28). Every other invalid property still reports.
    'css/no-invalid-properties': ['error', { allowUnknownVariables: true }],
    // A logical property follows the writing direction of the
    // language the page is shown in; a physical one assumes
    // left-to-right.
    'css/prefer-logical-properties': 'error',
    // A font size in a relative unit follows the size the reader set.
    'css/relative-font-units': 'error',
    // A selector runs three compounds at most and names no id: the two
    // bounds Sass Guidelines' and Primer's stylelint configs both
    // publish (`selector-max-compound-selectors`, `selector-max-id`). A
    // longer chain ties a rule to the shape of the page around the
    // element it styles. An id outweighs every class a rule can list,
    // so only another id, or the `!important` that `css/no-important`
    // refuses, overrides it: the stylesheet hooks on a class, and the
    // `id` stays in the page for the script, a label or a fragment. No
    // other count is bounded: the rule's maxima default to none, and
    // what a heavy selector costs, a later rule losing to it, is held
    // by `cssicorn/no-descending-specificity`.
    'css/selector-complexity': ['error', { maxCompounds: 3, maxIds: 0 }],
    // Bound to the engine `webviewFloorBlock` derives from — the iOS
    // 16.4 WebKit, never a Chromium — through the one knob the rule
    // has, a Baseline year: a feature passes once every core browser
    // had shipped it by that year's end. 2022 is the last year inside
    // the floor (its WebKit half is Safari 16.2 at the latest); 2023
    // would admit what Safari 16.5 brought (`&`-nesting — the one
    // nesting form the rule detects — and `:user-valid`) and that
    // engine lacks. The year moves with the App Store minimum
    // homey-kit's `ios-floor-watch.yml` records, and only with it.
    //
    // The proxy cuts the other way too: Baseline dates a feature by
    // the LAST core browser to ship it, so the year alone rejects CSS
    // WebKit had before the floor. Such a feature re-enters by exact
    // name with the Safari release that carries it (MDN
    // browser-compat-data), and only at 16.4 or below — measured over
    // the three apps' stylesheets (2026-09-07) and grown the same way:
    // an app meeting a new rejection reads the compat table, and the
    // feature either lands here with its release or gets rewritten.
    'css/use-baseline': [
      'error',
      {
        // Safari 16.2; dated 2023 by Firefox 113.
        allowFunctions: ['color-mix'],
        // `mask-image`: unprefixed since Safari 15.4, dated 2023 by
        // Chrome 120. `outline`: dated 2023 by Safari 16.4 itself, the
        // floor's own release, for following `border-radius`.
        allowProperties: ['mask-image', 'outline'],
        available: 2022,
      },
    ],
    // `eslint-cssicorn` 0.1 — unicorn's CSS half, moved out by unicorn
    // 77 (2026-10-09): the seven ids this block carried since 6.4.0
    // survive there only as deprecated stubs that lint nothing and
    // REJECT their options, so under 77 the apps' lint would have
    // exited at config load on the `allow` below while the six
    // option-less ids went silent. Enumerated rather than extended,
    // like the rest of this block, so the five floor-bound rules stay
    // in the refusal ledger and every rule is judged on what it can
    // CATCH here (the 2026-09-17 reading: a deprecated feature, a
    // selector written twice, a font family repeated in one stack, a
    // mistyped media feature, an annotation that is not one, a
    // pseudo-selector the engines do not know). Measured over the
    // twelve app stylesheets with 0.1.0: every rule below at zero
    // except `lowercase` (six `currentColor`, fixable) and
    // `no-redundant-longhand-properties` (one `column-gap` + `row-gap`
    // pair that is `gap`), both in com.melcloud.extension and paid by
    // its adoption pull request.
    //
    // Prettier lowercases hex colours only, never a value keyword, so
    // nothing else owns keyword case; one determinate fix.
    'cssicorn/lowercase': 'error',
    'cssicorn/no-deprecated-features': 'error',
    // Off in cssicorn's own `recommended` for the noise it makes on
    // large stylesheets, which a page's own stylesheet is not. Source
    // order that follows specificity is what keeps a later, weaker
    // selector from silently losing to an earlier one.
    'cssicorn/no-descending-specificity': 'error',
    'cssicorn/no-duplicate-font-family-names': 'error',
    // Not owned: @eslint/css 2.0 checks duplicate imports and
    // keyframe selectors, never two declarations of one property in a
    // block.
    'cssicorn/no-duplicate-properties': 'error',
    'cssicorn/no-duplicate-selectors': 'error',
    'cssicorn/no-invalid-media-features': 'error',
    'cssicorn/no-redundant-longhand-properties': 'error',
    // `margin: 1px 1px 1px 1px` is `1px`; fixable, and Prettier never
    // touches a value.
    'cssicorn/no-redundant-shorthand-values': 'error',
    'cssicorn/no-self-referencing-custom-properties': 'error',
    // Off in cssicorn's own `recommended` because `@keyframes` may
    // live in another file. Each app page ships ONE stylesheet, Homey's
    // runtime stylesheet injects custom properties (see
    // `allowUnknownVariables` above), not animations, and the twelve
    // files declare no `@keyframes` and reference no animation name —
    // so the guard is latent and honest here; a Homey-injected keyframe
    // would re-open this reason, never a disable.
    'cssicorn/no-unknown-animations': 'error',
    'cssicorn/no-unknown-annotations': 'error',
    // `::-webkit-details-marker` is the ONE pseudo-element the rule's
    // vocabulary lacks and the three settings pages need: they hide
    // the native disclosure triangle of `<summary>` to draw their own
    // chevron, and `list-style: none` alone does not reach the WebKit
    // the floor admits. An allowance, not a disable — the rule still
    // catches every other unknown selector.
    'cssicorn/no-unknown-pseudo-selectors': [
      'error',
      { allow: ['::-webkit-details-marker'] },
    ],
    // `0px` is `0`; fixable.
    'cssicorn/no-zero-length-unit': 'error',
    // The rule's default unit is `dvh`; its `unit` option would only
    // restate it.
    'cssicorn/prefer-explicit-viewport-units': 'error',
    // Space-separated colour arguments (`rgb(0 0 0 / 50%)`) and `::`
    // pseudo-elements — both shipped by every engine years before the
    // floor (Safari 12.1 and 3), and `css/use-baseline` at 2022 accepts
    // the output. Fixable.
    'cssicorn/prefer-modern-syntax': 'error',
    // Prettier lowercases a hex colour but never shortens it. Fixable.
    'cssicorn/prefer-short-hex-color': 'error',
    // `@property` is Baseline 2024 — Safari 16.4, the floor's own
    // release, shipped it and Firefox 128 dated it — so `css/use-baseline`
    // rejects the at-rule until the block allows it by name, the day a
    // page needs one; the descriptor check is live from that day.
    'cssicorn/require-property-descriptors': 'error',
    ...cssicornZeroThree,
    'unicorn/expiring-todo-comments': expiringTodoComments,
    // CSS has no line comment: a remark over several lines is one
    // block, the way these stylesheets write theirs, and a stack of
    // one-line blocks is the line-comment habit carried into a language
    // that has none. In unicorn 81's `recommended-css`, which this
    // block does not extend; a live off on TS/JS in the main table, for
    // a conflict between two fixers that does not exist here (no rule
    // of the block rewrites a comment). Fixable; a blank line keeps two
    // remarks apart.
    'unicorn/no-adjacent-block-comments': 'error',
    'unicorn/no-empty-file': 'error',
    // The CSS twin of core `no-loss-of-precision` (the JSON block
    // carries the JSON one): a numeric literal that does not survive
    // binary64. Zero sites (2026-10-09); off in every unicorn 77
    // preset, so it is enabled here or nowhere.
    'unicorn/no-loss-of-precision': 'error',
    'unicorn/no-missing-local-resource': 'error',
    'unicorn/no-shorthand-property-overrides': 'error',
    'unicorn/no-transition-all': 'error',
    'unicorn/text-encoding-identifier-case': 'error',
  },
}

// Class ordering with the Homey lifecycle hooks spliced after the
// constructor.
const appSortClassesOptions: Record<string, unknown> = {
  customGroups: lifecycleHooks.map((hook) => ({
    elementNamePattern: `^${hook}$`,
    groupName: lifecycleGroupName(hook),
    selector: 'method',
  })),
  groups: [
    ...sharedClassGroups,
    ...lifecycleHooks.map((hook) => lifecycleGroupName(hook)),
    ...sharedClassGroupsTail,
  ],
  newlinesBetween: 1,
  newlinesInside: 1,
}

// Per-app wire entries first (most specific), then the platform layer.
const appNaming = (
  wireNamingEntries: NonNullable<HomeyAppOptions['wireNamingEntries']>,
): NamingConventionOptions => ({
  extraEntries: [...wireNamingEntries, ...homeyNamingEntries],
})

// Under `module: preserve` an extensionless relative import of a `.mts`
// module is already TS2307, so what `import-x/extensions` covers is the
// `.ts` test and config files vitest and jiti resolve leniently: the
// family's explicit-extension convention
// (`rewriteRelativeImportExtensions`) held everywhere, zero sites
// (2026-09-27). Since import-x 4.18 an extension ALIAS — `./x.js` for
// `x.ts`, TypeScript's own ESM spelling — reads as the extension written
// and passes; the apps write the real one by convention, which no rule
// held before either (the report 4.17 raised named the resolved `.ts`, a
// side effect of its resolution read). The library preset omits the
// rule: TS2835 under `module: nodenext` owns it there.
const appExtensionsEntry: Linter.RuleEntry = [
  'error',
  'always',
  { checkTypeImports: true, ignorePackages: true },
]

const appMainBlock = ({
  bundledSourceGlobs,
  entryPointFiles,
  namespaceImportAllow,
  naming,
  templateExpressionAllow,
}: Pick<HomeyAppOptions, 'bundledSourceGlobs' | 'namespaceImportAllow'> & {
  readonly entryPointFiles: readonly string[]
  readonly naming: NamingConventionOptions
  readonly templateExpressionAllow: readonly TemplateExpressionAllowEntry[]
}): ConfigWithExtends => ({
  extends: mainExtends,
  files: [tsGlobs.ts, '*.config.{js,mjs}'],
  languageOptions: mainLanguageOptions,
  plugins: { '@stylistic': stylistic, perfectionist },
  rules: {
    ...sharedMainRules({
      entryPointFiles,
      extraneous: {
        devDependencies: [
          configFileGlob,
          'scripts/**',
          'tests/**',
          ...bundledSourceGlobs,
        ],
      },
      ...(namespaceImportAllow !== undefined && { namespaceImportAllow }),
      naming,
      templateExpressionAllow,
      unassignedImportAllow: ['source-map-support/register.js'],
    }),
    'import-x/extensions': appExtensionsEntry,
    'perfectionist/sort-classes': ['error', appSortClassesOptions],
  },
  settings: perfectionistSettings,
})

// Platform-imposed: the Homey loader reads `export default class` from
// the app, driver, device and api modules — a named export is not found.
const defaultExportBlock = (files: readonly string[]): Config => ({
  files: [...files],
  rules: {
    'import-x/no-default-export': 'off',
    'import-x/prefer-default-export': ['error', { target: 'any' }],
  },
})

// The Homey re-export shim needs the SDK dependency shape the rule
// cannot see.
const homeyShimBlock: Config = {
  files: ['lib/homey.mts'],
  rules: {
    'import-x/no-extraneous-dependencies': 'off',
    'import-x/no-named-as-default-member': 'off',
  },
}

const appTestsBlock = (naming: NamingConventionOptions): ConfigWithExtends =>
  testsBlock({
    ...testNamingRules(naming),
    // Test doubles cast wholesale around the SDK's branded types.
    '@typescript-eslint/no-unsafe-type-assertion': 'off',
  })

const appPackageJsonBlock: ConfigWithExtends = packageJsonBlock({
  // A Homey app is never published to npm, and `private: true` is the
  // machine-readable form of that fact (npm refuses `publish`). The
  // plugin's `require-exports`, `require-files`, `require-homepage`…
  // self-skip on a private package (`ignorePrivateDefault`), so the two
  // offs that stood here until 7.0.0 are gone with it;
  // `restrict-private-properties` then refuses the fields a private
  // package has no use for (`files`, `publishConfig` by default). NEVER
  // run `require-private`'s fixer: it writes `"private": false`
  // (measured 2026-09-28) — an adoption sets `true` by hand first. No
  // `enforceForPrivate`.
  // 1.14: a Homey app is never published and its `name` is the
  // repository name (`com.melcloud`), so no scope is imposed — `allowed`
  // alone leaves an unscoped name unreported (zero sites on the three app
  // manifests, 2026-11-04) and keeps a FOREIGN scope reported, without a
  // fixer. Not `preferred`: that would autofix the private manifests into
  // a scoped name (the library preset's verdict, where publication
  // imposes the scope).
  'package-json/prefer-scoped-name': ['error', { allowed: ['@olivierzal'] }],
  'package-json/require-private': 'error',
  'package-json/restrict-private-properties': 'error',
})

/**
 * The Homey-app family preset: everything the three apps share. Each
 * app's overlay keeps its globs and its documented verdicts.
 * @param options - What the app states of itself.
 * @returns The flat config blocks, in the order ESLint applies them.
 */
export const homeyApp = (options: HomeyAppOptions): Config[] => {
  const {
    bundledSourceGlobs,
    defaultExportFiles,
    entryPointFiles = [],
    jsdocFiles,
    namespaceImportAllow,
    templateExpressionAllow = [],
    webviewFloorFiles,
    wireNamingEntries = [],
    wireNamingFiles = [],
  } = options
  const naming = appNaming(wireNamingEntries)
  const isScoped = wireNamingFiles.length > 0

  return defineConfig([
    agentSessionsIgnore,
    linterOptionsBlock,
    appMainBlock({
      bundledSourceGlobs,
      // What the SDK loader takes by its path is what it reads a default
      // export from.
      entryPointFiles: [...defaultExportFiles, ...entryPointFiles],
      ...(namespaceImportAllow !== undefined && { namespaceImportAllow }),
      naming: isScoped ? appNaming([]) : naming,
      templateExpressionAllow,
    }),
    // After the main block, so the scoped files win the override.
    ...(isScoped ? [wireNamingBlock(wireNamingFiles, naming)] : []),
    jsdocBlock([...jsdocFiles], { isPublished: false }),
    webviewFloorBlock(webviewFloorFiles),
    homeyShimBlock,
    defaultExportBlock(defaultExportFiles),
    // The platform entries, never the wire's: a config file speaks no
    // wire. No typedoc-key shape either (the library preset's): typedoc
    // never runs on an app, so its config files hold the bare core.
    configTsBlock(appNaming([])),
    configJsBlock,
    htmlBlock,
    jsonBlock(['app.json', 'locales/*.json']),
    cssBlock,
    markdownBlock,
    appTestsBlock(naming),
    yamlBlock,
    appPackageJsonBlock,
  ])
}
