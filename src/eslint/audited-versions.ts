/**
 * The plugin versions the rule tables in this directory were last
 * audited against, as `major.minor`. Dependabot moves the pins in
 * `package.json` without anyone reading what a release added — a new
 * rule, a new option, a widened default — so the tables drift behind
 * the tools that run them. `tests/unit/audited-versions.test.ts` fails
 * the moment an installed plugin's `major.minor` leaves this table:
 * re-read that release's notes, adopt or refuse what it adds in the
 * tables, and move the entry in the same pull request. A patch bump
 * passes without ceremony.
 *
 * THE CRITERION of every verdict (CLAUDE.md opens with it): a rule, or
 * an option of a rule, is adopted or refused on the practice it holds.
 * A site count decides nothing in either direction: zero sites is no
 * reason to adopt, many are no reason to refuse or to soften, and an
 * option that clears the reports of the day has to defend itself the
 * same with none. The counts below are measures, dated, beside their
 * reasons.
 *
 * A FULL reading — every rule of every plugin against the tables, not a
 * release's delta — was done on 2026-09-15 and again on 2026-09-27
 * (CLAUDE.md, plugin triage; the second one measured every unconfigured
 * rule over the seven consumers and admitted three plugins: es-x,
 * regexp, eslint-comments). Between the two, entries moved by DELTA
 * readings of their release notes, each measured over the eight
 * repositories before it moved (2026-09-22: eslint 10.11, unicorn 76,
 * package-json 1.9, html-eslint 0.66; 2026-09-29: typescript-eslint 8.71,
 * jsdoc 65; 2026-10-09: eslint 10.12, unicorn 77 with eslint-cssicorn 0.1
 * — the CSS half unicorn moved out — perfectionist 5.12, package-json
 * 1.10, jsdoc 65.2, yml 3.9; 2026-10-14: unicorn 78, eslint-cssicorn
 * 0.2, jsdoc 65.3 — measured with a pack of this package installed in
 * the seven consumers, and a probe config extending each repository's
 * own for the rules no preset turns on; same day, html-eslint 0.67 and
 * es-x 10.1, zero sites over the seven consumers; 2026-10-22: jsdoc 65.4
 * — `check-tag-names`' fixer moves `@prop` descriptions onto the
 * properties they name, under the preset's `typed: true`, behaviour only
 * — perfectionist 5.13 — `sort-constructor-parameters` refused in the
 * ledger, 15 positional constructors over the eight repositories; the
 * sort fixes, zero sites, and the settings values it now validates at
 * lint start, accepted — and typescript-eslint 8.72 — `await-thenable`'s
 * `allowMixedPromiseArrays` kept at its strict default, `no-deprecated`
 * on object literals and `require-array-sort-compare` on tuples, zero
 * sites — measured with a pack in the seven consumers); 2026-10-24:
 * unicorn 79 — `no-top-level-side-effects` refocused on global mutations
 * on import, which is exactly the `"sideEffects": false` contract the
 * eight manifests declare; its new `checkUnknownCalls` kept off, because
 * no allow-list reaches silence: `allow` trusts only a direct call on an
 * imported binding, so the chained zod builders, `new Set`/`new Map`,
 * `String.raw` templates and local table builders stay reported (17 in
 * `src` here, 15 under the widest principled allow; melcloud-api 246 →
 * 76 under a sixty-name zod allow, heatzy-api 46 → 37), and a
 * `@__PURE__` on each remaining site is bundler semantics no runtime of
 * the family consumes, which a tagged template cannot carry at all; the
 * maintainers keep it opt-in since the rule "does not prove purity";
 * `comment-content`'s `ignore` is an option on a rule the family does not
 * configure; the sharper
 * `prefer-smaller-scope` found ten type aliases over the three apps' tests,
 * paid by the adoptions — package-json 1.11 — `consistent-property-aliases`
 * and `consistent-package-manager-declaration` adopted, zero sites — and
 * eslint-cssicorn 0.3 — three rules adopted, two refused in the ledger
 * (`consistent-custom-property-fallbacks` out of domain, `prefer-subgrid`
 * owned by `css/use-baseline` at the floor knob), thirteen
 * `no-redundant-shorthand-values` sites paid by the adoptions;
 * 2026-11-04 (measured on APFS clones of the eight repositories with a
 * pack built from the bumped pins): eslint 10.13 — `no-use-before-define`
 * now reports references inside an IIFE, a widening that touches only the
 * `variables: false`/`classes: false` escape hatches; the rule itself is
 * in no table, left to TypeScript's TDZ checks, and would report 20 legal
 * closure-ordering sites family-wide (a module-level arrow calling a
 * `const` declared below it, resolved at call time) — and 10.14 —
 * `func-name-matching` reworked its property-descriptor reading under
 * the `considerPropertyDescriptor` the main table sets, zero sites over
 * the eight repositories; package-json 1.12 — `sort-collections` gains
 * key selectors, an option on a live off the formatter owns — 1.13 —
 * `require-override-restrictions`, adopted in the shared table at zero
 * sites — and 1.14 — `prefer-scoped-name`, adopted in both presets on the
 * publication fact (`preferred: '@olivierzal'` for the libraries,
 * `allowed: ['@olivierzal']` for the apps), zero sites on the eight
 * manifests; jsdoc 65.4.1–65.4.3, regexp 3.3.2–3.3.3 and typescript-eslint
 * 8.72.1 are fixes only; `@eslint/css` 2.0.1 is baseline data the consumers'
 * trees already resolve; vitest 5.1.0 ran the eight suites green;
 * 2026-11-09 (measured with a pack of the bumped tree in APFS clones of
 * the seven consumers — each clone's own lint first, zero new sites,
 * import-x 4.18's analysis rewrite included, then a probe config
 * extending each repository's own with the candidates at their
 * defaults): import-x 4.18 — four barrel rules ported from
 * eslint-plugin-barrel-files: `avoid-re-export-all` adopted in the
 * shared table at zero sites, `avoid-namespace-import` adopted there too
 * — it exempts `import type * as` by construction, the module-type
 * naming the apps' tests need (twelve sites), and the overlay's
 * `namespaceImportAllow` names com.melcloud's two dialect entries —
 * with `no-namespace`, its fixable twin without that exemption, retired
 * from the library preset into the ledger as owned (8.8.0; 8.7.0 had
 * kept the twin and was never adopted), `avoid-barrel-files` and
 * `avoid-importing-barrel-files` refused in the ledger (the family's
 * barrels are package entries, and 331 of 425 import sites a
 * dependency's entry point); `no-rename-default` refused there too (its
 * premise fails on published bindings and on the platform's same-named
 * default exports); `order`'s `'top'` mode owned by
 * `perfectionist/sort-imports`' leading side-effect group, a ledger
 * row; `extensions` now reads an extension alias (`./x.js` for `x.ts`,
 * TypeScript's ESM spelling) as the extension written, so the app
 * preset's report on the resolver fixture's `.js` stand-in is gone — the
 * one behaviour change the rewrite brought, caught by the presets suite,
 * not by the consumers (zero sites: the apps write the real extension) —
 * and its `checkSelfReference` is inert by construction — an
 * app declares no `exports` map, so no self-reference resolves, and the
 * libraries, which do, run no `extensions` (TS2835 owns it there) — and
 * the `whitelist`s of `no-duplicates` and `no-rename-default` name
 * nothing here; html-eslint 0.68 — `lowercase` now admits an uppercase
 * `DOCTYPE`, which Prettier lowercases on every page anyway,
 * `require-attrs` checks its `value` once a `conditions` clause matched
 * (the block states none) and `no-extra-spacing-text`'s `skipComments`
 * is an option on a ledgered refusal; yml 3.10 — `max-len`, adopted in
 * the YAML block at 80 with the `uses:`-line and URL exemptions, 63
 * sites paid by the adoptions; 2026-11-18 (measured on 2026-11-16 with a
 * pack of the bumped tree in APFS clones of the seven consumers, each
 * verdict then challenged by refuters and, for the contested one, by two
 * advocates): unicorn 80 — its three new `recommended` rules arrive as
 * live offs in the main table, `require-spread-parentheses` (redundant,
 * Prettier writes the parentheses), `prefer-regexp-exec` (owned by
 * `@typescript-eslint/prefer-regexp-exec`) and `prefer-options-parameter`
 * (refused: it bans the platform's `(subject?, options?)` idiom, and its
 * `checkWithoutOptionsObject` only adds reports to that check);
 * `no-async-promise-finally`, out of `recommended` in 80, is a ledger row
 * owned by `@typescript-eslint/strict-void-return`; `prefer-ternary`'s new
 * `checkNestedTernaries` stays off, 32 of its 35 rewrites rejected by
 * `no-nested-ternary`; the two new opt-out options, `no-immediate-mutation`'s
 * `checkCollections` and `prefer-smaller-scope`'s `checkTypeAliases`, keep
 * their `true` defaults; `checkBufferDecoding` is an option on two floor
 * refusals; and the widenings cost one site, com.melcloud's error count
 * (`prefer-minimal-ternary` on a member chain), rewritten in the adoption;
 * 2026-11-20: `@eslint/markdown` 9.0 — its rules declare `meta.languages`
 * (`no-bare-urls` and `table-column-count` GFM-only, the Markdown
 * block's language) and `table-column-count` leaves `recommended`,
 * which the block enables by name; unused-directive locations remapped;
 * its fixes measured zero sites old and new over the eight
 * repositories' Markdown; 2026-11-21 (measured with a pack of the
 * bumped tree in clones of the seven consumers): eslint 10.15 —
 * behaviour only, zero new sites: `func-names` reads `__proto__` and
 * assignment targets, `accessor-pairs` string and computed descriptor
 * keys, `no-invalid-this` TypeScript assertions, `no-shadow` a
 * specifier's own `type` modifier; jsdoc 65.5 — the occasion of a FULL
 * reading of the plugin, every rule and option against the table and
 * not the release's delta (CLAUDE.md, the 8.11.0 entry), each fixer
 * tried on a fixture before it was kept or withheld. The release
 * itself: `publicOnly` on the three description rules is not taken — a
 * block that exists is held to the whole table wherever it stands;
 * `require-param-name` gains a fixer no option withholds, reasoned at
 * its rule site; `useObjectTypeForDestructuredRoots` shapes a fixer
 * the table withholds, and writes a JSDoc type; the `fix` option of
 * `implements-on-classes` writes one too; the new options of
 * `imports-as-dependencies` sit on a ledgered refusal; the `flat/all`
 * configs are not extended, the family building on the TSDoc preset;
 * and `require-throws` now sees a throw under a bare `finally` and in
 * a function called where it is defined, zero sites. jsdoc
 * 65.4.4–65.4.12 are fixes and one speed-up, typescript-eslint 8.72.2
 * fixes only; same day, for 8.12.0 (a pack of the bumped tree in the
 * seven consumers' clones, then a probe config for the one opt-in):
 * `@stylistic` 6.0 — the four rules the table sets keep their options
 * (`quotes` loses spellings it never used), and two widen what they
 * leave alone: `multiline-comment-style` skips the `@ts-` directives,
 * `prettier-ignore`, the `v8`, `c8` and `node:coverage` pragmas,
 * webpack's magic comments and the triple-slash references, where it
 * skipped the linters' directives and istanbul's, and `spaced-comment`
 * a triple-slash reference written without its space; zero sites over
 * the seven consumers. Its two new rules, `jsx-shorthand-boolean` and
 * `jsx-shorthand-fragment`, enter the main table as latent guards, and
 * `jsx-pascal-case`, the third `suggestion` rule of its JSX half, the
 * ledger; `jsx-indent`, `jsx-props-no-multi-spaces` and
 * `jsx-sort-props` are gone, none of them configured; the rest of the
 * release is layout, the formatter's. perfectionist 5.14 —
 * `sort-modules` gains `sortArrowFunctions`, kept at its default and
 * reasoned at the rule site, and reads the dependencies a decorator
 * names, zero sites. typescript-eslint 8.73 is read and HELD, the
 * entry staying at 8.72: for the experimental TypeScript 7.1 backend
 * of its project service, the parser declares an optional peer on
 * `@typescript/native` at `>=7.1.0-dev.20261009.1`, the name under
 * which the family's 6/7 layout installs the 7.0 compiler. The peer is
 * there and too old, and npm settles it with a compiler nobody chose:
 * npm 10.9.8 and 11.20.0 both nest the day's nightly
 * (`7.1.0-dev.20261121.1`) beneath `@typescript-eslint/utils` when
 * they resolve this package's manifest from nothing, and on the lock
 * npm 11 writes from the previous one, npm 10's `npm ci` stops
 * (`Missing: @typescript/native@7.1.0-dev.20261121.1 from lock file`).
 * The hold is re-examined the day `@typescript/native` is a 7.1 here,
 * a version that range admits. A hand brings that day: Dependabot
 * proposes no `npm:` alias (its run of 2026-11-21 looked at 34 of the
 * 36 dependencies this manifest declares, the two compilers left out),
 * so the suite carries a date that asks, and `.github/dependabot.yml`
 * ignores the releases in between. What 8.73 brings was measured
 * before the hold:
 * `no-unsafe-class-instance-assignment` arrives through
 * `strictTypeChecked` (a value used where a class instance is expected
 * and that no constructor of that class made), 17 sites, every one in
 * a test (api-core 10, two tables of errors whose rows TypeScript
 * reduces to one of their classes; melcloud-api 6 and heatzy-api 1, a
 * helper meant for doubles taken for a non-null assertion, and a
 * foreign transport handed over on purpose), and
 * `consistent-type-imports` narrows the place it reports at;
 * 2026-11-26, for 9.0.1 (a pack of the bumped tree in clones of the
 * three apps, the consumers that lint HTML): html-eslint 0.69 — the two
 * installs expose the same 66 rules, schemas and five shared configs,
 * so no table moves; the release is fixes. Two reach rules the block
 * runs: `no-duplicate-id` judges the content of each `<template>` as a
 * tree of its own, and `no-invalid-attr-value` stops refusing a
 * duration on `<time datetime>` and an empty `contenteditable`
 * (html-standard 0.0.14). The five pages lint clean before and after
 * and hold none of the three; on a probe page five reports fall and
 * none appears. The rest lands on rules the block turns off (`indent`,
 * `require-closing-tags`), on a ledgered refusal
 * (`no-extra-spacing-text`) or on a fixer no HTML file reaches
 * (`require-button-type` in a template literal). Its guard against
 * malformed attributes is partial: an attribute with no name stopped
 * the run in `no-obsolete-attrs` and now stops it in
 * `no-duplicate-attrs`, so such a page fails the lint either way, with
 * its file and line; 2026-12-04, for 9.2.0 (a pack of the bumped tree
 * in copies of the seven consumers, each repository's own lint first,
 * then a probe config extending it for the candidates): import-x 4.19 —
 * `no-unused-modules` lists the files itself and reports again, on the
 * ESLint 10 where it had done nothing since that major. At the entry
 * the table carried, 743 reports over the eight repositories, 720 of
 * them on a file something other than a module of the repository loads
 * by its path: 221 test files, 21 root configs, the 440 exports of what
 * the five libraries publish, what the SDK loader takes in an app. The
 * presets name those files: the family's conventions in one pattern, a
 * library's published modules read off its manifest's `exports` map, an
 * app's `defaultExportFiles`, and the rest through `entryPointFiles` (a
 * setup file in com.melcloud, two stand-ins here). The 23 left are
 * exports no module imports, paid by this release and the adoptions:
 * two here, 21 over melcloud-api and the three apps.
 * `no-self-package-import` is adopted in the shared table and
 * `no-duplicates` takes `considerReexports`, zero sites each;
 * `includeTypes` stays off on `no-cycle` (an erased import makes no
 * cycle at run time; 118 such cycles measured over four consumers) and
 * on `no-unresolved` (the compiler owns a type-only specifier, TS2307
 * and TS1149), both reasoned at the rule site; `transitiveDependencies`
 * of `no-extraneous-dependencies` is not taken, a module importing what
 * its own manifest declares; the new options of
 * `no-relative-parent-imports` and `consistent-type-specifier-style`
 * move neither refusal, each a ledger row with its reason since 9.3.0,
 * the `import-x/parsers-next` setting on a parser the presets hand
 * ESLint themselves, and `no-self-import` joins a `recommended` the
 * presets do not extend, the table holding it at `error` already; the
 * fixes to `export`, `namespace`, `default`, `extensions` and
 * `no-duplicates` report nothing new. package-json 1.15 —
 * `no-nonportable-scripts`, adopted in the shared table, at its default
 * since 9.3.0: the three platforms npm runs a script on, the `rm -rf`
 * of the five libraries' `build` becoming a purge through Node. 9.2.0
 * had narrowed it to macOS and Linux, an option taken where the reports
 * were not, which a site count never justifies; 1.14.1 is a speed-up.
 * eslint 10.16 — suggestions on `eqeqeq`, `no-eq-null` and
 * `no-new-native-nonconstructor`, and behaviour changes in `no-shadow`,
 * `no-use-before-define`, `no-invalid-this` and `no-unused-vars`, zero
 * new sites. yml 3.10.1 fixes a rule the YAML block leaves to Prettier.
 * jsdoc is read to 65.7 and HELD at 65.5.6, the entry staying at 65.5:
 * from 65.5.7 the plugin depends on `@typescript-eslint/utils` at
 * `^8.74.0`, which the 8.72 this package holds does not satisfy, so npm
 * nests a second typescript-eslint beneath it, the 8.74 whose parser
 * brings the nightly compiler the first hold keeps out (on the lock npm
 * 11 writes, npm 10's `npm ci` stops again, `Missing:
 * @typescript/native@7.1.0-dev.20261202.1 from lock file`). The two
 * holds lift together; the suite holds this one by the tree, a single
 * copy of the parser, and `.github/dependabot.yml` ignores the releases
 * in between. 65.5.1 to 65.5.6 are fixes, zero new sites; what waits
 * behind the hold is read and not measured: an opt-in `fixExamples` on
 * a processor the presets do not run (65.6), a `publicOnly` option on
 * `require-throws` (65.7), and fixes; 2026-12-04, for 10.0.0: no
 * release read, every verdict of the tables and of the ledger re-read
 * against the criterion above, each reason with its numbers struck
 * out. `unicorn/no-break-in-nested-loop` loses `checkContinue`, which
 * reported what `prefer-continue`'s fixer writes; the four caps and
 * `prefer-combined-guards`' two options keep their values on a reason
 * that holds without a count; `css/selector-complexity` keeps the one
 * bound two published guides share, three compounds, and loses six
 * maxima fitted to a stylesheet; and the app preset's exemption of
 * the `any` rules in device suites is gone, the suites typed first
 * (CLAUDE.md, the 10.0.0 entry); 2026-12-20, for 10.1.0: unicorn 81
 * adds seven rules. `no-magic-escape-sequences`, `prefer-map-get`,
 * `prefer-named-character-references` and `prefer-string-coercion` run
 * through `recommended`, the named references on HTML, Markdown and
 * JSON too and refused on CSS in the ledger; `no-adjacent-block-comments`
 * is a live `off` on TS/JS, two fixers on one comment, and runs on CSS;
 * `no-caught-error-message-rewrite` is adopted from opt-in and
 * `no-two-element-array-literal-loop` refused in the ledger. Of its
 * options, `checkConditionalPushSpreads` and `checkStrings` are taken,
 * the strict setting of each, and `checkNamePlacement` is not, reasoned
 * at its entry; `no-null` now reports the `null` type and stays off;
 * `filename-case` exempts GitHub's issue templates itself, which
 * retires the YAML block's `directoryRoots`; and `ignore` on
 * `no-missing-local-resource` lets the rule run on HTML, the build's
 * bundle its one exemption, which ends that ledger refusal. html-eslint
 * 0.70 adds `enforceMetaOrder` on `head-order`, taken. eslint 10.17,
 * import-x 4.20 (`forceFix` on `order`, which perfectionist owns here)
 * and `@stylistic` 6.1 change behaviour only. eslint-config-prettier
 * 10.2, which this package ships on a range, turns off ten html-eslint
 * rules, the vitest padding rules and `@stylistic/curly-newline`: it runs
 * in the two main blocks alone, where no html-eslint rule loads, and the
 * test block restates `vitest/padding-around-all` after it, on a reason.
 * typescript-eslint 8.76 brings `no-unsafe-class-instance-assignment`
 * through `strictTypeChecked`, silent here, and `ignoreAccessors`,
 * taken, `grouped-accessor-pairs` owning a split pair; `allowEnum` stays
 * off. jsdoc 65.9 makes `flat/recommended-tsdoc` prefer `@typeParam`,
 * which the settings turn back to `@template`, and `publicOnly` stays
 * off. Both come with TypeScript 7.1.2, which lifts the hold, on the
 * owner's word that a release delivering rules skips the seven-day
 * cooldown; every other version this release moves to is seven days
 * old at least; 2026-12-22, for 10.2.0: no release read. The two
 * verdicts 10.0.0 had left to the owner are settled:
 * `css/selector-complexity` takes the second bound the two guides
 * share, no id, and eslint-plugin-promise stays out, the one rule it
 * was thought alone to bring held by unicorn since its 72; package-json
 * 2.0, read to 2.0.0-beta.5 (2026-12-23) — it lints through the
 * `@eslint/json` language, which its two presets now bring themselves;
 * `order-properties` leaves every preset, so its live `off` becomes a
 * ledger row, and `sort-collections` moves to `stylistic`, still a
 * live `off`; the three rules its presets gain already ran at `error`
 * here; its engines move this package's Node 26 floor to 26.13.0.
 */
export const AUDITED_PLUGIN_VERSIONS: Readonly<Record<string, string>> = {
  '@eslint/css': '2.0',
  '@eslint/js': '10.0',
  '@eslint/json': '2.1',
  '@eslint/markdown': '9.0',
  '@eslint-community/eslint-plugin-eslint-comments': '4.8',
  '@html-eslint/eslint-plugin': '0.70',
  '@stylistic/eslint-plugin': '6.1',
  '@vitest/eslint-plugin': '1.6',
  eslint: '10.17',
  'eslint-cssicorn': '0.3',
  'eslint-plugin-es-x': '10.1',
  'eslint-plugin-import-x': '4.20',
  'eslint-plugin-jsdoc': '65.9',
  'eslint-plugin-package-json': '2.0',
  'eslint-plugin-perfectionist': '5.14',
  'eslint-plugin-regexp': '3.3',
  'eslint-plugin-unicorn': '81.0',
  'eslint-plugin-yml': '3.10',
  'typescript-eslint': '8.76',
}
