# tsconfig bases and typedoc: the record

The dated record behind `.claude/rules/tsconfig-typedoc.md`. A rule says what holds
now; an entry here says what was measured, and what was refused, on its
day. When the two disagree, the rule is right and this file is history.

## The bases

- Path-bearing options (`outDir`, `rootDir`, `include`) never enter the
  tsconfig bases: paths in an extended tsconfig resolve relative to the
  BASE file (inside `node_modules` for consumers), so a base carrying
  them resolves an empty file list. Pinned by a test.
- Two tsconfig bases, two subpaths (`tsconfig/app`, `tsconfig/library`),
  plus ONE overlay, `tsconfig/declarations` (8.6.0): `skipLibCheck: false`
  and `noEmit`, the two options of the second program a repository runs
  over the `.d.ts` files of its own that its main program loads,
  composed with its own tsconfig through an `extends` list. An overlay,
  not a third family: it carries the verdict `skipLibCheck: true` cannot
  carry — that setting is the modern default and stays in both bases
  (homey-api's own `.d.ts` does not even compile, and TypeScript exempts
  no package), but it skips a repository's OWN declaration files, where
  an unresolved name keeps its spelling, relates like `any` and reports
  nothing: the extension's `homey-api-override.d.ts` carried a dead
  `Homey` for fourteen months that way (2026-11-04).
  `check-declarations.sh`, run by `reusable-ci.yml` in every consumer,
  proves each such file is in that program and that `typecheck` chains
  it; a repository whose program loads none has nothing to prove — the
  libraries, and this repo, whose test fixtures sit outside its
  program. The `.ts` spelling of a declaration file was measured and
  refused: the Homey CLI compiles from `tsconfig.json` and would ship
  empty fossils. Nothing else. The `-build` aliases retired in 5.0.0
  were content-free
  `{ extends }` shells of those two: measured 2026-09-07, one consumer
  extended one of them and none the other, while a build config already
  names its base once (its own `tsconfig.json`, or the plain base). Four
  twins on two spellings is the shape that drifts; the suite pins the
  export map to the files on disk in both directions. The bare `.`
  export went with them — imported by no consumer, a duplicate of
  `./eslint`. The top-level `types` that pointed at it STAYS, inert:
  with an `exports` map present nothing reads it, but the library
  preset's own `package-json/require-types` demands one, and an
  overlay `off` to delete one line costs more than the line (weighed
  2026-09-14).

## typedoc

- `typedoc-plugin-mdn-links` and `typedoc-plugin-coverage` are the
  mirror case: the typedoc preset names them and typedoc loads them by
  name from the CONSUMER's tree, so the claim is on the consumer — and
  it is declared in NO field the installer reads, not even the optional
  peer that would be the textbook place. 5.0.0 first declared them so,
  beside `typedoc`, and the consumers' dry adoptions caught the flaw
  before release: GitHub Packages strips `peerDependenciesMeta` from
  the packument. Measured 2026-09-07 on 4.5.0 — `npm view` of its
  `peerDependencies --json` lists the four peers and of its
  `peerDependenciesMeta --json` prints nothing, while
  `npm pack` of the same version carries the map and an npmjs control
  (`eslint-plugin-import-x@4.17.1`) keeps its own. So every optional
  peer reaches a consumer as a mandatory one: `node_modules/typedoc`
  (`dev: true, peer: true`) and fourteen packages under it sat in the
  three apps' locks on that day's `main`, since their first adoption,
  and the 5.0.0 draft would have added both plugins beside it. A
  `file:` install of the tarball honours the flag the registry drops,
  which is why a dry adoption against a pack LOSES typedoc where the
  registry re-pin adds it — the two channels answer differently, and
  only the registry's answer ships. Removing the field removes the
  class: `peerDependencies` names the tools every consumer runs
  (eslint, prettier, vitest) as plain peers, there is no
  `peerDependenciesMeta` to strip, and the tarball says what the
  packument says. typedoc and its plugins stay devDependencies here for
  the proof — a real typedoc run over a fixture, both plugins loading
  and leaving their trace (the coverage badge, the MDN links on the lib
  symbols the fixture names) — and the README's typedoc
  section carries the install line and the majors proven. Those links
  were nearly all missing until 8.12.0: the plugin resolves a symbol by
  the package its declaration sits in and knows three by name, while
  under the TypeScript 6/7 layout the lib declarations sit in
  `@typescript/old`. Only the inherited members of `Error` resolved (5
  links on the fixture, its `{@link TypeError}` apart, 12 with the
  base's `additionalModuleSources` entry), a `{@link TypeError}` failed
  the docs gate in the libraries,
  and the suite's own comment had explained the missing `Promise` link
  by the plugin having no page for it — an explanation nobody had
  measured. Pinned in
  `export-contracts.test.ts`: the three names in no installer field,
  the peer set exact, no meta. Re-verify through the registry, never
  the tarball, once 5.0.0 is published: `npm view` of 5.0.0's
  `peerDependencies --json` must name exactly those three, and the
  apps' re-pin locks must lose `node_modules/typedoc`.
- The typedoc preset makes EVERY warning fatal (`treatWarningsAsErrors`,
  9.0.0), where it made the validation's alone. The case: homey-kit's
  README gained a `yaml` fence on 2026-11-23, a workflow shown to its
  callers; `highlightLanguages` did not list the language, typedoc
  published the block as plain text under a warning, and the docs build
  exited 0 through two reviews of that README. `yaml` joined the list in
  the same change. Measured before the switch, with the option passed on
  the command line: api-core, heatzy-api and melcloud-api build without
  a warning, homey-kit with that one alone (exit 5), and an undocumented
  export still fails under the wider option (exit 4), so the narrower
  one is gone rather than kept beside it. A language a README starts to
  use is added to the list here, in the package: the suite builds the
  fixture with a `yaml` fence, asserts that the run says nothing and
  that the block is highlighted, and runs a second build over a `toml`
  fence that must fail.
