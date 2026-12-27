---
paths:
  - 'src/eslint/**'
  - '/eslint.config.ts'
  - 'tests/fixtures/**'
  - 'tests/unit/audited-versions.test.ts'
  - 'tests/unit/presets.test.ts'
  - 'tests/unit/refused-rules.test.ts'
---

# ESLint presets

The criterion that opens `CLAUDE.md` decides every rule. To judge one, use
the `eslint-verdict` skill. The record is `.claude/decisions/eslint-presets.md`,
and `.claude/decisions/plugin-triage.md` for what each release brought.

## What the presets carry

- Family policy only: what was measured identical across the consumers,
  parameterized by measured deltas (globs, wire-naming entries,
  `entryPointFiles`). A verdict with a repo-local reason stays in that
  consumer's overlay; moved here, it is imposed on every other one.
- A repository fits `homeyApp` or `library`, or the family gains a preset
  here. Never hand-assemble a third: the fragments of `shared.ts` and
  `helpers.ts` stay module-internal.
- `./eslint` is the one entry point: the two presets, their option types,
  `webviewFloorBlock` and `ConfigWithExtends`. A runtime test pins its
  export names, since `import-x/no-unused-modules` cannot judge what
  another repository imports.
- `agentSessionsIgnore` keeps everything under a root `.claude/` out of
  the lint but the tracked doctrine: `decisions/`, `rules/`, `skills/`.
  The rest is the sessions' own, whole checkouts included.

## How a verdict is written

- An adopted rule runs at `error`. Nothing runs at `warn`: a presets test
  fails on one.
- A rule some preset enables and the family refuses is a live `'off'` at
  its rule site, with its reason.
- A rule no preset enables is refused in `refused-rules.ts`, with its
  class, its reason and its owner when there is one. Never write an
  `'off'` for it: ESLint accepts one for a rule that does not exist, so
  nothing would validate it.
- A rule that enforces only what its options declare is left out
  altogether when the family declares nothing for it.
- A count goes beside the reason, with its date.
- `audited-versions.ts` names the `major.minor` each plugin was last read
  at. A bump that turns its suite red is a person's to settle: read the
  notes, adopt or refuse what they add, move the entry, in one pull
  request.
- `DEVICE_NODE_FLOOR` is the lowest Node among the Homey Pro models the
  apps serve, the 2016-2019 ones included. It moves when the owner stops
  serving them, never with a firmware.

## Fixers

- Take a rule's fixer only when the error determines its correction. One
  that chooses between two corrections deletes or rewrites what a person
  wrote: `jsdoc/check-param-names`, `require-param`, `require-jsdoc`,
  `check-tag-names` and `normalize-see-links` keep theirs off.
- `--fix` runs unattended in every consumer. Pin a fixer by a real `--fix`
  run, never by reading the option back.

## Naming

- The core is strict and never loosens for the whole family. The
  departures are scoped: capability-shaped keys in the app preset,
  typedoc's keys on root config files in the library one, the test
  block's formats, and each repository's `wireNamingEntries`.
- `wireNamingFiles` emits the scoped block from the preset, because the
  options array of `naming-convention` replaces rather than merges. A
  consumer names its files and never restates the policy.
- Anchor every wire filter (`^…$`): a filtered entry outranks the core's
  `requiresQuotes` exemption.
- A wire exception is an exact name the protocol imposes. A name of our
  own is renamed, never excused.

## What belongs to Prettier

- `eslint-config-prettier` does not hand over the `html/` rules, so that
  split is kept by hand and held by a real `format` call in the presets
  suite. A new `html/` rule is classed first: redundant or conflicting
  with Prettier's output, or at `error` when Prettier does not do the
  work (`head-order`, `sort-attrs`, `no-whitespace-only-children`,
  `lowercase`).
- The order of `package.json` is Prettier's: `order-properties` and
  `sort-collections` stay off. On a condition-keyed `exports`, ESLint
  writes `default` before `types`, and TypeScript stops seeing the types.
- `package-json/prefer-scoped-name` takes `preferred` in the library
  preset and `allowed` in the app one. Never `preferred` for an app: its
  manifest is private, so `--fix` would rename it.

## The webview floor

- `webviewFloorBlock` is es-x's es2023 table corrected by
  browser-compat-data for the WebKit of iOS 16.4, with `AbortSignal.any`
  banned by hand, since es-x knows ECMAScript alone. `css/use-baseline`
  holds stylesheets to the same engine: year 2022, plus an exact-name
  list of what WebKit shipped earlier.
- Both derive from the App Store minimum that homey-kit's
  `ios-floor-watch.yml` records. When it moves, re-derive the block and
  its docstring here and the recorded value there, together.
- A block that sets `no-restricted-disable` restates `restrictedDisables`:
  its options replace the main block's.
