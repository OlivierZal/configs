# ESLint presets: the record

The dated record behind `.claude/rules/eslint-presets.md`. A rule says what holds
now; an entry here says what was measured, and what was refused, on its
day. When the two disagree, the rule is right and this file is history.

## The criterion (read this before any rule decision)

**A rule, or an option of a rule, is adopted or refused on the practice
it holds, and on nothing else.**

- **A site count decides nothing, in either direction.** "Zero sites"
  is no reason to adopt: a rule that costs nothing today is still a
  rule to hold and to explain. "Too many sites" is no reason to refuse,
  nor to soften: a practice worth holding is paid for in the code, by
  the adoption that brings it. A count is a MEASURE, written down with
  its date, beside the reason and never in its place.
- **What presides is the modern best practice**: what the rule
  protects, who already owns it (the compiler, the formatter, another
  rule), what the platform does, what current tools do by default.
- **Over-engineering is no excuse to dodge one.** The word names a
  mechanism that buys nothing the practice asks for (a dependency for
  one line, an abstraction over a difference), never the practice
  itself.
- **An option is taken only if it IS the practice.** One that happens
  to clear the reports of the day is suspect by construction: it has to
  defend itself the same with no report at all. It may state an
  external constraint (an identifier a platform imposes), never the
  absence of a need.
- **The code adapts to the rule**, in the adoption that brings it. The
  rule is not shaped to the code.

The test of a verdict: read its reason with the numbers struck out. If
nothing is left, the count decided, and the verdict is to be made
again.

Written in `CLAUDE.md` itself because the discussion came back at
every reading (the owner's rule: 2026-09-27, 2026-11-09, 2026-12-04,
2026-12-20).
9.2.0 took an option of `package-json/no-nonportable-scripts` where its
five reports were not, and 9.3.0 undid it the same day; 10.0.0 then
re-read every earlier verdict against it (`plugin-triage.md`).

## The boundary (the reason this package exists at all)

- The presets carry FAMILY policy: everything measured identical across
  the seven consumers, parameterized only by measured deltas (globs,
  wire-naming entries, coverage leg).
- Per-repo verdicts stay per-repo: documented `'off'` ledgers, ignores,
  and any rule adjustment with a repo-local reason live in each
  consumer's overlay, never here. Moving a verdict here silently
  imposes it on every other consumer.
- ONE ignore is family policy, and the presets carry it since 10.3.0:
  `.claude/` (`agentSessionsIgnore`, first block of both). It is the
  agent sessions' directory, and a session's worktree
  (`.claude/worktrees/<name>/`) is a checkout of the very repository.
  Every repository of the family git-ignores the directory whole and
  none tracks a file under it (nine repositories, measured 2026-12-23),
  which is the "measured identical" the first bullet asks for; ESLint
  reads no `.gitignore`, so the host linted the checkout: every file a
  second time, its imports unresolved from a root with no
  `node_modules`. Measured that day in one consumer: 122 errors, every
  one in a neighbouring session's worktree, none in CI, which never
  sees the directory. Two consumers already ignored it in their own
  overlay; said once here, those two entries go with the adoption.
  The pattern is the ROOT's: a `.claude/` deeper in the tree is nobody's
  session, and a session linting from inside its worktree has that
  worktree for root, so it still lints its own checkout (both measured
  by an independent reading before the release).
  Reading the consumer's whole `.gitignore` (`includeIgnoreFile`, which
  `eslint/config` exports) was NOT taken: it would move every
  repository's own ignores here at once, the opposite of the bullet
  above, for one directory.
  Narrowed on 2026-12-27, when this repository's doctrine left
  `CLAUDE.md` for `.claude/decisions/`, `.claude/rules/` and
  `.claude/skills/`, the same move being proposed in the eight others
  that day. The ignore keeps those three in the lint, held to the
  Markdown table like the file they came from, and takes out everything
  else under the directory. Measured before it: none of the nine tracked
  a file under `.claude/`, so a repository that has not moved yet has
  nothing more to lint. What it costs: a file a session leaves untracked
  in one of the three is linted too.

## Naming doctrine

- Strict core, scoped departures. Properties are camelCase by default;
  the only softenings are the Homey preset's capability-id-shaped keys
  (platform-imposed), each repo's filter-scoped `wireNamingEntries`,
  the library preset's typedoc-key shape on root config files
  (tool-imposed, below), and the test block's widened property
  formats. The core NEVER
  loosens family-wide — and no consumer re-derives the policy locally:
  a hand-kept copy is how one app's overlay silently drifted lax while
  claiming to be stricter.
- `wireNamingFiles` emits the scoped block FROM the preset because
  `naming-convention`'s option array replaces rather than merges: a
  consumer narrowing the vocabulary by hand would restate the whole
  family policy (boolean prefixes, unused-parameter underscores,
  quoted-key exemption), which is the shape that drifts. The caller
  names its files, never the policy.
- Every wire filter is anchored (`^…$`): a filtered entry outranks the
  core's `requiresQuotes` exemption, so an open-ended `^[A-Z]` filter
  once captured quoted `'Content-Type'` headers and demanded a rename.
- Wire exceptions are exact-name allowlists justified by the protocol
  that imposes them (API field, payload key, platform vocabulary) —
  anything of our own naming gets renamed, not excused.
- Root config files (`*.config.{js,mjs,mts,ts}`) run the core policy
  since 7.0.0; the `off` that stood there had no recorded reason.
  Measured 2026-09-28 over the seven consumers with the core: nine
  findings, every one a key typedoc matches VERBATIM —
  `externalSymbolLinkMappings` by the exported symbol (`Redaction`,
  `LifecycleEvents`, `SessionAPIConfig`, `SyncCallback`, PascalCase by
  our own `typeLike` format) and `navigationLinks` by the rendered
  label (`GitHub`) — all in the four libraries' `typedoc.config.js`,
  the apps at zero. The library preset routes them by SHAPE
  (`typedocKeyEntry`: anchored `^[A-Z][A-Za-z0-9]*$`, `format: null`,
  the way the Homey capability shape is routed); the app preset keeps
  the bare core, typedoc never running on an app. A DECLARED deviation
  from the 7.0.0 spec, which asked for the exact names: an exact list
  in a shared preset couples every new symbol mapping in a library to
  a configs release, and the config block deliberately receives no
  consumer entries (a config file speaks no wire), so a consumer-kept
  list would need a new option. The trade is an uppercase-initial key
  of our own choosing passing unreported in a library's config file —
  a spelling the family never writes for an option. The owner rules;
  the exact-name form (a per-library option of typedoc symbol names)
  is the alternative.

## The eslint entry point

`./eslint` publishes the two presets, their option types (`HomeyAppOptions`,
`LibraryOptions`, `TemplateExpressionAllowEntry`), `webviewFloorBlock` and,
since 7.0.0, the `ConfigWithExtends` type it returns (one `defineConfig` input,
so a consumer can name it) — nothing else since 5.0.0. Nineteen fragment
re-exports and two option types rode out for "the day a repo genuinely fits
neither family": measured 2026-09-07, no consumer imported any of them, and the
set could not have assembled a third family anyway (`mainLanguageOptions`,
`wireNamingBlock` and `testNamingRules` were never exported). The verdict is the
naming doctrine's own: a repo fits one of the two families, or the family gains
a preset HERE — never a hand-assembled third, which is the copy that drifts. The
fragments stay module-internal in `shared.ts` and `helpers.ts`.

8.0.0 (2026-10-14) closed the last duplicate spelling: the
`./eslint/homey-app` and `./eslint/library` subpaths, which exposed the
barrel's own bindings and split the family across three import
spellings, are gone; `./eslint` is the one entry point, as this section
had said since 5.0.0. Verified beforehand: byte-identical configs, no
test or document pinned the subpaths, six one-line imports moved with
the adoption.

Pinned by a runtime test of the barrel's export names, because the
rule that reports an unused export cannot judge a published one:
`import-x/no-unused-modules` reads one repository, and what a package
publishes is imported from another. The rule reports again since 9.2.0
(`plugin-triage.md`), and a published module is one of the files the presets
keep it off, so a dead name in the barrel is still this test's to
catch.

## Adopting a fixer

A rule's fixer is adopted when the ERROR DETERMINES ITS CORRECTION, and
refused when it does not — the same question for every opt-in fixer the
family meets, asked once here rather than re-argued per rule.

`jsdoc/check-param-names` is the worked example, because its one
switch (`enableFixer`) drives two fixers that answer the question
differently. Out-of-order `@param` tags have exactly one correct
arrangement — the names already match the signature, only their
positions differ, and each description travels with its own tag — so
automating that would be the same handover as `sort-tags` and
perfectionist. A duplicate `@param` has two opposite corrections (a
stale copy to delete, a mistyped name for another parameter), and the
fixer settles it by deleting the later tag with whatever a human wrote
there (reproduced 2026-11-20: the description meant for `count` gone, a
bare `@param count` in its place). No option separates the two, so the
switch is off since 8.11.0 — it was on until then, taken for the first
fixer before the second was reproduced — and both stay reports, as the
orphan and the mismatch always were (`extraParams`, `badParamNames`:
"delete this doc" or "you forgot the parameter", "the doc is wrong" or
"the signature is"). A fixer that chooses between two corrections
deletes or rewrites prose a human wrote. The same question withholds
four more jsdoc fixers, each reasoned at its rule site: `require-param`
(it invents the name of a destructured parameter and writes stubs),
`require-jsdoc` (it writes an empty block), `check-tag-names` under
`typed` (it deletes a tag typedoc publishes) and `normalize-see-links`
(it writes a link typedoc misreads). The plugin offers its suggestions
in the editor regardless, which is where a judgment call belongs.

`--fix` runs unattended in every consumer, so a fixer is family policy
either way, never a convenience: pin it behaviourally (a real `--fix`
run that rewrites, or a real one that leaves the block alone) rather
than by asserting the option value back.

## The refusal ledger

The ledger is `src/eslint/refused-rules.ts` (7.0.0), and a refusal
never lands as a dead `'off'` again. ESLint accepts `'off'` for a rule
name that does not exist (verified 2026-09-27), so an `off` on a rule
no extended preset turns on is never validated: the plugin renames or
drops the rule and the line rots in silence, still claiming a verdict —
sixteen such lines stood in the tables, one of them dead twice over
(`@stylistic/max-len`, with no `@stylistic` preset extended AND
eslint-config-prettier already listing it). The presets carry only LIVE
settings: a rule some preset enables and the family disables stays an
`'off'` at its rule site with its reason, validated by the preset that
enables it (`unicorn/no-this-assignment`, the `html/` conflicting set,
the es-x BCD corrections); every refusal of a rule that was never on is
an entry in the ledger — class (`owned`, `conflicting`, `redundant`,
`domain`, `floor`, `vocabulary`), reason, the owner when there is one,
the device-floor major a `floor` refusal waits on — and
`tests/unit/refused-rules.test.ts` proves each entry against the
installed plugins: the rule exists and is not deprecated, it is off or
absent wherever its plugin runs, its owner runs at `error`, and a
`floor` refusal goes red the day `DEVICE_NODE_FLOOR` reaches the API it
waits for, forcing the adoption. That constant is the LOWEST Node among
the Homey Pro models the apps serve, the 2016-2019 ones included: a
newer Node on the later models would not move it, because a manifest
asks for a version of Homey, never for a model nor a version of Node, so
code written for the newer one would install on the older models and
fail there. It moves with the owner's decision to stop serving them, never
with a firmware. Absence of a use case is not a
refusal of a practice: the three offs on `unicorn/comment-content`,
`string-content` and `id-match` — rules that enforce only what their
options declare, and the family declares nothing — were deleted
outright rather than ledgered, and `jsdoc/require-tags` (read with
65.2) stays unconfigured for the same reason: it requires only the
tags its options name on every block, and the family names none.

## The HTML formatting handover

The family rule everywhere else — the formatter formats, the linter
lints — reaches HTML too, and reaches it BY HAND.
`eslint-config-prettier` is what normally performs the handover, and
it runs in the two main blocks alone. Measured when the split was made,
it disabled 358 rules and **zero** `html/` ones; since 10.2 (2026-12-08)
it lists ten `html/` rules, each already off here or never on, and
still not `require-closing-tags`, which the ` />` Prettier writes on a
void element violates. So the `html/` split stays hand-maintained, held
to real Prettier output by the presets suite, entry by entry, each
naming which of two reasons retires it:

- **redundant** — Prettier's output already satisfies the rule
  (`class-spacing`, `element-newline`, `no-extra-spacing-text`,
  `no-multiple-empty-lines`, `no-trailing-spaces`, `quotes`);
- **conflicting** — Prettier's output VIOLATES the rule, so keeping it
  would fail every formatted file (`attrs-newline`; `indent`, Prettier
  indents two where the rule wants four; `no-extra-spacing-tags` and
  `require-closing-tags`, both tripped by the ` />` Prettier writes on
  void elements).

The classification stays; since 7.0.0 WHERE an entry lives follows
whether it is live. A rule `html/recommended` turns on is a LIVE `off`
at the block in `homey-app.ts` (the four conflicting ones,
`element-newline` and `quotes`), validated by the preset that enables
it. A rule the recommended set never enables — the four other
redundant ones and the two SEO refusals — is an entry in
`src/eslint/refused-rules.ts`, class `redundant` or `domain`, because
an `off` on a rule nothing turns on validates nothing (ESLint accepts
it for a rule that does not exist).

The conflicting half is the load-bearing discovery: one Prettier pass
over a settings page that lints clean today raised 78 errors, from
those four rules and nothing else. Three rules that LOOK like
formatting are kept for the mirror reason — Prettier does not do them,
so dropping them would drop the convention itself: `head-order` (never
reorders `<head>`), `sort-attrs` (preserves the attribute order it is
given) and `no-whitespace-only-children`. `require-closing-tags` is the
one that deserved an argument rather than a reflex: its name suggests
validity, but the spec makes a trailing slash on a void element
meaningless, not invalid — both spellings parse to the same DOM, so it
is style, and style is Prettier's.

`lowercase` left the redundant list on 2026-09-15: Prettier lowercases
only the element and attribute names it knows (its own output keeps
`onClick`, `DATA-FOO`, `<MY-ELEMENT>`), so it neither guarantees nor
contradicts the rule, which is kept at `error` like `head-order`. The
same audit adopted five more, none of them formatting: `require-attrs`
(`defer` on every external script) and `no-restricted-attr-values`
(`type="module"`), the two halves of the cold-boot verdict every page
documents; `no-restricted-attrs` (inline handlers) and
`no-restricted-tags` (`<style>`), the two doors out of the TypeScript
bundle and the `css/` table; and `use-baseline` at the CSS rule's year.
The two SEO rules (`require-meta-description`,
`require-open-graph-protocol`) are refused in the ledger, class
`domain`, with their reason: a Homey webview is never crawled — never
on in `html/recommended`, so the `off` they had at the block was dead.

`tests/unit/presets.test.ts` locks it with a real `format` call, both
ways: Prettier's own output must lint clean, a misformatted page must
raise nothing, and an invalid ARIA role must still be reported. Adding
an `html/` rule means classifying it the same way — and one that
Prettier neither guarantees nor contradicts belongs at `error`.

## The package.json order handover

Field and collection order in `package.json` are the FORMATTER's, and
7.0.0 made the presets say so: `package-json/order-properties` (from
the plugin's `stylistic` set) and `package-json/sort-collections` (from
`recommended`) are LIVE offs in `packageJsonBlock`. Both wrap
`sort-package-json`, as does `prettier-plugin-packagejson` in the
family's prettier preset — three readers of one table whose orders are
identical today but move in minors and ride two different Dependabot
groups. Since 8.5.0 the two readers resolve ONE copy of it:
`prettier-plugin-packagejson` 3.1.0 and `eslint-plugin-package-json`
1.14 both depend on `sort-package-json` 4, so the lock holds a single
`node_modules/sort-package-json` where it nested a 3.7.1 under the
prettier plugin before (measured 2026-11-04) — the orders cannot differ
today, but the next minor of either plugin can split them again, so the
handover stands. Nor are they identical everywhere: `sort-collections`
sorts the top-level keys of `exports` code-unit-wise while
`sort-package-json` keeps path order and moves `default` last, so on a
condition-keyed `exports: { types, default }` ESLint writes
`{ default, types }` — TypeScript then stops seeing `types` — and the
next Prettier pass restores it, a fight reproduced 2026-09-27. One
owner, the formatter.
The same release settled the app/library split of the plugin's
`require-*` rules on the machine-readable fact: a Homey app is never
published, so `require-private` and `restrict-private-properties` run
at `error` in the app preset (never its fixer — it writes
`"private": false`), and the plugin's `require-exports`,
`require-files`, `require-homepage`… self-skip on a private package,
which retired the two app-side offs; the libraries add
`require-publishConfig`, the scoped package's declaration of its
registry. package-json 1.10 (7.1.0) added one rule the shared table
takes at `error`, `require-package-json-export`: once an `exports` map
exists Node hides the manifest unless `"./package.json"` is exported,
which the four libraries did by hand and this package had forgotten —
inert on a private app (no `exports`), live the day one gains a map.
package-json 1.12 gave `sort-collections` key selectors — an option on a
live off, the formatter still owns the order. 1.13 and 1.14 (8.5.0) added
two rules, both measured at zero sites over the eight manifests on
2026-11-04. `require-override-restrictions` runs at `error` in the shared
table: an `overrides` selector without a version range pins a transitive
for every dependent version, forever — the workaround that outlives its
cause, the shape the dependency doctrine refuses outright; that doctrine
(no `overrides` at all) stays the stronger rule and is not mechanised,
the lint is the latent guard. `prefer-scoped-name` is split on the same
machine-readable fact as `require-private`: the library preset sets
`preferred: '@olivierzal'`, because GitHub Packages accepts only a
package scoped to the repository owner (the `restrict-dependency-ranges`
`forPackages` precedent) and the rule's fixer rewrites a `private: true`
manifest only, so an unattended `--fix` never renames a published
package; the app preset sets `allowed: ['@olivierzal']`, because a Homey
app is never published and its `name` is the repository name, so no
scope is imposed — an unscoped name passes, a foreign scope stays
reported, and there is no fixer. `preferred` must never reach an app:
with it, the three private app manifests autofix into
`@olivierzal/com.melcloud` and its siblings (one fixable report per
app, measured). The suite pins both halves with real `--fix` runs.

## The iOS floor watch

Lives in homey-kit since 6.1.0 (`ios-floor-watch.yml`, monthly and on
dispatch; its issue lands where the webview-floor doctrine is). The
`homey-app` preset's `webviewFloorBlock` and `css/use-baseline` year
derive from the value that workflow records (16.4, read 2026-08-11 and
RE-ATTESTED 2026-09-27 on Homey 10.1.1 of 2026-09-02, through both the
App Store page and the iTunes Lookup API), so a move it reports is
re-derived HERE, in the preset, and the two restatements — the preset's
docstring and the workflow's recorded value — move together across the
two repositories. Context, not derivation: iOS 16 is the ceiling of the
iPhone 8, 8 Plus and X, under about one per cent of devices per
TelemetryDeck and Statista (2026-06 to 2026-08); the floor stays
derived from the store minimum, never from a share.

What the block enforces since 7.0.0, and why each line is there. The
detection is `eslint-plugin-es-x`'s `flat/restrict-to-es2023`, the
maintained edition table, in place of hand selectors that named three
features (`Object.groupBy`, `Map.groupBy`, the `v` flag, iterator
helpers by a member-name regex) and missed `Promise.withResolvers`,
which the docstring called out as Safari 17.4 and nothing banned. The
floor is an ENGINE, so the table is corrected by browser-compat-data
(6.1.5, read 2026-09-27) where the iOS 16.4 WebKit ships a feature the
table places above es2023: five LIVE offs (`String#isWellFormed` and
`toWellFormed`, `Atomics.waitAsync`, resizable and growable
`ArrayBuffer`s — es2024 — and `Array.fromAsync`, es2026 in es-x's
table), while `ArrayBuffer#transfer` (17.4) stays banned by
its own rule. The `v` flag is refused ONCE: `require-unicode-regexp` at
`{ requireFlag: 'u' }` reports it, `es-x/no-regexp-v-flag` is off as
its twin (two errors per literal before, and only the core rule reaches
`new RegExp(x, 'v')`). es-x is ES-only, so the one Web API the floor
excludes is banned by hand — `no-restricted-properties` on
`AbortSignal.any`, Safari 17.4 per caniuse, with the hand-composition
(`AbortSignal.timeout` plus a listener, both Safari 16) in the message.
`import-x/no-nodejs-modules` rides along at zero sites: in the two
libraries' floor files no bundler stands between the source and the
browser, so the lint is the only guard. Without type information the
iterator-helper rules report only what they can prove is an iterator;
the presets' project service gives them the types, and the suite proves
it on a fixture project (a Map iterator's `.map` reports, an array's
`.map` over `Object.entries` does not). The block carries `extends`, so
it is a `defineConfig` input — the shape every consumer already feeds
it to.
