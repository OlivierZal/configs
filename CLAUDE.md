# CLAUDE.md

Shared tooling for the OlivierZal repo family — EIGHT repos as of
2026-08-30: three Homey apps (`com.melcloud`, `com.heatzy`,
`com.melcloud.extension`), two API SDKs (`melcloud-api`, `heatzy-api`),
the two shared runtimes they build on (`api-core`, `homey-kit`), and
this package. That makes SEVEN consumers — every repo but this one.
Prefer naming the set over counting it: the numbers below went stale
the day `api-core` joined, in every repo at once, because nothing
machine-checkable holds them. Two delivery channels: the npm package
`@olivierzal/configs` (eslint/prettier/tsconfig/typedoc/vitest presets,
compiled to `dist/`) and reusable GitHub workflows pinned by commit
SHA, the release tag as the pin's version comment. `vX.Y.Z` tags serve
both channels — bump once, release once.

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

Written at the head of this file because the discussion came back at
every reading (the owner's rule: 2026-09-27, 2026-11-09, 2026-12-04,
2026-12-20).
9.2.0 took an option of `package-json/no-nonportable-scripts` where its
five reports were not, and 9.3.0 undid it the same day; 10.0.0 then
re-read every earlier verdict against it (Plugin triage).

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
- This package's `engines` is NOT the device floor the four runtime
  libraries declare (the three apps derive theirs the way this package
  does, and state the device floor in `compatibility`) — nothing here
  reaches a Homey, so it answers a
  different question: what does the toolchain need in order to install
  and run? That makes it derived from the dependency tree, never copied
  from a sibling. Measured 2026-08: `eslint-plugin-package-json` requires
  `^22.22.2 || >=24.15.0`, so the long-standing `>=22.19.0` declared a
  floor this package could not actually install on, and `.nvmrc` sent
  every fresh clone there. Both now name the derived value; re-derive it
  when the tree moves rather than nudging it by hand — as 7.0.0 did
  (2026-09-27): `eslint-plugin-es-x` requires
  `^22.23.0 || ^24.18.0 || >=26.4.0`, package-json's range is the
  `^22.22.2 || >=24.15.0` above, and their intersection —
  `^22.23.0 || ^24.18.0 || >=26.4.0`, es-x's own range, the narrower
  of the two — is what `engines` names now.
- `.nvmrc` is the INSTALL floor, in every repo of the family, and it is
  derived HERE: the lowest Node the tree this package imposes on every
  consumer installs on — 22.23.0 since 7.0.0, from
  `eslint-plugin-es-x`'s `^22.23.0 || ^24.18.0 || >=26.4.0` (22.22.2
  before it, from `eslint-plugin-package-json`'s
  `^22.22.2 || >=24.15.0`). It is not `engines`. The four libraries keep
  `engines` at the device floor, what their code needs where it runs,
  and this package and the three apps derive theirs from their tree
  and state the device floor elsewhere. Recorded 2026-09-07 with the
  libraries' move to 22.22.2 (their 5.0.0 adoption), moved 2026-09-27
  with es-x; re-derive when the tree moves, never nudge by hand.
- The device floor is Node 26 (`DEVICE_NODE_FLOOR`), ABOVE the install
  floor, where it sat below it while the device ran Node 22 (22.20
  against 22.23.0, an `EBADENGINE` warning on the apps' coverage leg).
  So the two floors no longer meet in one number everywhere. A
  repository whose code runs on a Homey needs the device floor to run
  its own suite: the four libraries name it in `engines` and in
  `.nvmrc`, and an app, whose tree holds those libraries, derives the
  same floor from it. This package holds none of them and runs on no
  Homey: its `engines` and its `.nvmrc` stay the toolchain's, and its
  CI names its own legs for that reason (CI matrix doctrine).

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
(Plugin triage), and a published module is one of the files the presets
keep it off, so a dead name in the barrel is still this test's to
catch.

## Pin doctrine

- Version comments are verified, never trusted. Dependabot has
  maintained them since 2022, but it never corrects a comment that is
  already wrong and only rewrites one the version ends — so an
  unverified comment is disinformation, worse than none. The check
  re-derives the truth from the upstream on every run and fails closed
  when refs are unreadable: a lookup outage must not bless the very
  claims it can no longer verify.
- `# untagged: <reason>` records a verified FACT (no tag reaches the
  pinned commit), not an opt-out: the check queries the upstream and
  fails when some tag does reach it (naming that tag) or when the
  reason is empty. Dependabot is documented to move such a pin to
  another untagged branch HEAD, comment untouched
  ([dependabot-core#14716](https://github.com/dependabot/dependabot-core/issues/14716))
  — harmless here, since the claim is re-derived on every run and a
  version comment is demanded the moment a tag reaches the commit.
- Prefer re-pinning to a real tag over `untagged:` when the delta is
  proven inert (diff the commits); the annotation is the last resort
  for upstreams where the tagged commit is genuinely unusable.
- Refs to THIS repo may never use `untagged:` (every release is
  tagged — it could only dodge the two-channel agreement), and their
  comment tag must equal the consumer's `@olivierzal/configs` npm pin:
  one version covers both channels. The ADOPTION moves them together,
  in one hand-made pull request: Dependabot's proposal of the npm pin
  is the signal and never the vehicle, since a commit added to its
  branch is refused by the Sonar gate, and the consumer's
  `github-actions` ecosystem ignores `OlivierZal/configs`, because two
  separate ecosystem PRs would each fail the two-channel check and
  deadlock.
- What the audit ledger read is what a consumer installs (8.12.0).
  Every package of `src/eslint/audited-versions.ts` that the presets
  ship is a dependency at an EXACT version. Nine of them sat on a caret
  until then (the three `@eslint/*` languages and `@eslint/js`,
  html-eslint, @stylistic, the vitest plugin, es-x, import-x): the
  ledger watches this repository's tree alone, so a consumer's lock
  could resolve a minor nobody had read. Pinned by the ledger's suite.
  `eslint` is the one audited package a consumer declares itself, and
  it moves the same way: the adoption carries
  `npm install -D eslint@~<the minor read>`, and the consumer's npm
  ecosystem ignores eslint's minors and majors — 10.13 was merged by
  the lane in the seven consumers between 2026-10-24 and 2026-10-29,
  and read here on 2026-11-04. The other fix weighed, a peer range
  naming the minor (`~10.15.0` for `>=10.6.0`), keeps one owner and is
  NOT taken: how Dependabot reports the peer conflict it would raise in
  a consumer has not been tried. The range that stands, `>=10.6.0`, is
  es-x's own floor: `eslint-plugin-es-x` 10.1.0 declares that very peer.

## CI matrix doctrine

- Removing a defect class beats guarding it. Two independent inputs
  that must agree — a matrix of versions, and a separate
  `coverage-node-version` compared against it — can always disagree, and
  that disagreement was silent: no coverage, no Sonar upload, three
  green legs, nothing missing to notice, since `Test (Node latest)` and
  SonarCloud are outside every repo's required set. Carrying the flag
  inside the leg (`matrix.include`, `coverage: true`) leaves nothing to
  misspell, and shrank the guard that watched for it from 285 lines to
  a count. Prefer this move wherever two inputs are required to match.
- A comment asserting an invariant is not a mechanism. Read every
  workflow comment the same way: what enforces this?
- `node-versions` versions are quoted. `22.20` unquoted is JSON for the
  number 22.2, which installs the 22.2 line — but it now also renames
  the leg to `Test (Node 22.2)`, so the required context of the right
  name never reports and the merge blocks. Loud, so unguarded: a second
  diagnosis of an already-noisy failure is upkeep with no reader.
- Each entry names a required status check (`Test (Node <entry>)`) in
  every consumer's ruleset. Changing the list renames contexts that
  then never report, and a required context that never reports blocks
  every merge — a caller changing it updates its ruleset in the same
  move. The default list is test-pinned for that reason.
- The default's coverage leg is the device floor: `Test (Node 26)`,
  the Node class a Homey runs the family's code on, held to
  `DEVICE_NODE_FLOOR` by the suite so that the leg and the lint's
  floor move in one pull request. It is what refuses eslint-plugin-n
  (Plugin triage). This repository passes its own list, on the lowest
  line its `engines` admits: nothing here reaches a Homey.
- `Test (Node latest)` must stay OUT of the required contexts: its
  `continue-on-error` keeps the RUN green, not the check run. Verified
  holding on all eight repos (re-read 2026-08-30, api-core included);
  deliberately NOT automated —
  reading rulesets needs an `administration: read` token on every CI
  run of every repo, which is a standing credential for a setting that
  changes once a decade. `latest` is a moving target, so requiring it
  would hand every Node release the power to block every merge in the
  family for a break that is not ours. An early-warning leg, not a gate.

## Sonar gate doctrine

- The bar lives in `scripts/check-sonar-gate.sh` (`NEW_CODE_BAR` and
  `OVERALL_BAR`, which `HOUSE_BAR` joins per event), stated ONCE for
  every project instead of restated in each consumer's CI:
  `violations`, `duplicated_lines_density` and their `new_*` twins at 0,
  `coverage`/`new_coverage` at 100, `security_hotspots_reviewed` and its
  `new_*` twin at 100. Until 8.3.0 it lived in the `Olivierzal way`
  quality gate, the organisation default on the Team plan; the
  organisation moves to the Free plan (2026-10), which has no custom
  quality gate — its built-in `Sonar way` accepts 80 % coverage and 3 %
  duplication on new code — so the bar moved into the family's own CI.
  Facts verified before the move (2026-10-21, the Web API and the
  docs): the eight projects' `Sonar way comprehensive` profiles are
  BUILT-IN profiles, which the Free plan keeps, so the rule set does not
  change with the plan — only the gate does, and the script holds the
  bar on the same analysis; the Free plan analyses the main branch and
  the pull requests that target it, so a stacked pull request gets no
  analysis and the script refuses it («no analysis … is published»)
  until it targets `main`; the no-cost OSS plan would keep a custom
  gate, but it is selectable at organisation creation only (Sonar
  staff, 2026-10-01), at the price of the eight projects' history —
  refused.
  - Hotspots are the one axis the platform will not take literally:
    SonarCloud refuses `security_hotspots` as a gate condition
    («cannot be used to define a condition») because it models hotspots
    as a review workflow, not a defect count. `*_reviewed` at 100 % is
    the expressible form — and the stronger one, since it demands a
    recorded human verdict rather than forbidding a flagged pattern.
    With zero hotspots the measure reads 100, so the condition is
    vacuously satisfied.
- The scanner holds the FLOOR, the script holds the BAR, both on the
  same analysis. The scan step passes `-Dsonar.qualitygate.wait=true`,
  so it blocks on the analysis task it just submitted and exits non-zero
  when the built-in gate rejects it — a floor violation fails the
  coverage leg, already a required context, naming the commit that
  caused it. The `Sonar` job then reads the measures back
  (`api/measures/component`: the four `new_*` on a pull request, all
  eight on a push) and rejects on the house thresholds. The read is a
  verification, not a dashboard, because it is tied to the commit: the
  published analysis of that pull request or branch must be of THIS
  commit (`HEAD_SHA` against the listing's `commit.sha` — a sibling run
  publishing in between fails the read and asks for a re-run, which is
  what waiting on one's OWN task used to guarantee). Every read goes
  out under the token the scan ran under; a 5xx, a 429 or a dropped
  connection gets three attempts, each bounded so the three stay inside
  the job's timeout, and any other status is a verdict on the request.
- ONE window per event, each answering for what it can cause — the same
  split by TIME as the dependency doctrine below. The split is the
  platform's, mirrored by `HOUSE_BAR` rather than decided afresh:
  SonarCloud holds a pull request analysis to a gate's new-code
  conditions and a branch to both, and the script selects the same
  tables. It lands where the house reasoning did. A pull request answers
  for the code it introduces, which is Clean as You Code and is enough
  alone: every change lands through a gated pull request, so an overall
  at zero stays at zero by induction. The single drift that escapes the
  induction is an analyser update raising issues on untouched code; no
  pull request causes it, so it surfaces on `main`, where it is loud and
  blocks no review it has nothing to do with. Every push to `main` that
  creates a workflow run evaluates both windows, and since 8.12.0 a
  SCHEDULED run does too, daily, in every caller (`schedule` in its
  `ci.yml`; the scan step and the gate both name the event). The sweep
  was refused on 2026-10-21 as a re-reading of what the last push had
  measured, on a premise with a hole it named itself: a merge performed
  with the repository's `GITHUB_TOKEN` (the Dependabot auto-merge)
  creates no run. Measured on six such merges (2026-11-19): no CI, no
  zizmor and no Sonar analysis on any of them (CodeQL's default setup
  alone ran), three pull requests of one base merged within forty
  seconds in this repository, and the rulesets of the four
  repositories concerned do not require a branch to be up to date — so
  the tree the lane leaves on `main` was first built by whichever push
  a person made next. Requiring an up-to-date branch
  would let the lane merge one pull request a week (Dependabot does
  not rebase a sibling that is merely behind); a token other than
  `GITHUB_TOKEN` would put a write-scoped secret in the shared lane.
- An EMPTY window is not an UNVERIFIED one, and the script keeps the
  distinction the platform's gate makes. Sonar analyses no Markdown, so a
  documentation-only pull request comes back without a single
  line-derived figure — a measure with no subject, not a measure that
  failed — and a condition with no measure cannot reject. Measured
  2026-08: a `CHANGELOG.md`-only pull request returns `new_coverage`
  absent and the gate `OK`. Reading those payloads by hand cost this
  house a correction; the script logs a missing measure as an empty
  window and rejects nothing — but a measure PRESENT in a shape the
  read does not know (neither `value`, nor `period`, nor `periods`)
  fails, since a vocabulary change passing the bar vacuously and in
  silence is the one failure mode the move must never have.
- SonarCloud never runs on a Dependabot pull request, and this house
  keeps it that way BY CHOICE: a path exists — on Dependabot-triggered
  runs `secrets.*` resolves from the Dependabot secrets store, so
  registering `SONAR_TOKEN` there would make these pull requests
  genuinely analysed — and it is refused on threat model, not
  inexistence. The token would enter the environment of the job that
  installs the very dependency version under review, and scoping it to
  the scan step does not close that (an install script can poison
  `$GITHUB_ENV` and read a later step's environment), on top of a
  second secrets store to rotate across the family. Re-evaluate if
  that model changes. Nor is the `workflow_run` split worth it — an
  unprivileged job producing a coverage artefact and a privileged one
  scanning it — since it adds a second workflow to eight repos and
  check-run plumbing back to the pull request, strictly more machinery
  than the exemption it would retire. So
  the gate ACCEPTS such a pull request only after establishing that
  every commit on it is Dependabot's own. That clause is not
  decorative: a fix pushed onto such a branch by hand — or by the
  dependabot-fix workflow 6.0.0 retired, whose success path was
  exactly that push — would otherwise reach `main` having been read by
  no analysis at all.
  - AUTHORSHIP is the whole check, and the file allowlist that used to
    accompany it is gone. Dependabot authors manifests, lockfiles and
    pinned references — never source — so its own commits cannot move a
    metric; the list restated that and let a grouped pull request
    rewrite a whole workflow anyway, which is false comfort rather than
    depth. Whatever the clause lets through is analysed by the push
    build on `main` regardless.
- A fork pull request cannot be verified either, and there the gate
  FAILS rather than waving it through — a fork carries source.
- The context is `ci / Sonar` and the name must not move: it lands in
  eight rulesets — one per repo, all eight verified carrying it
  2026-08-30 — and a required context that never reports blocks
  every merge. Adopt in two steps — ship the version, watch the job
  report correctly on real pull requests, THEN add the context to the
  rulesets. Adding it first would gate merges on a job whose API
  assumptions have never run.

## Dependency doctrine

- Dependabot proposes no `npm:` alias, so the two compilers of the 6/7
  layout (`typescript`, an alias of `@typescript/typescript6`, and
  `@typescript/native`, an alias of `typescript`) move by hand in the
  eight repositories, patches included. Read in its own job log: the npm
  run of 2026-11-21 here looked at 34 of the 36 dependencies the manifest
  declares, those two left out, and dependabot-core's npm file parser
  drops a requirement that starts with `npm:` (read in its source the
  same day). The first release to fall in either range since the layout
  (2026-08-11) was TypeScript 7.1.2 (2026-12-17), moved by hand in the
  eight repositories with 10.1.0 (2026-12-20), the manifests on
  `npm:typescript@^7.1.2`: the floor the typescript-eslint parser's
  optional peer asks for, which a 7.0 answers with a second compiler
  nested beneath it.
- A hand adoption keeps the cooldown Dependabot keeps
  (`cooldown: default-days: 7`): a version a reading moves to is seven
  days old at least, and its lock is written with
  `npm install --before=<seven days ago>`, which holds the resolution
  to that date, transitive versions included. Two exceptions, both the
  owner's. A security fix, as for Dependabot, whose security updates
  skip the cooldown. And a release that brings rules or options the
  reading adopts, on his word of 2026-12-20 (upgrade what can be, if it
  delivers the new rules), with the versions it requires and no other:
  a young transitive version no range forces goes back to the cutoff,
  its lock entry removed and resolved again under `--before`, never by
  an `overrides`. 10.1.0 was the first: TypeScript 7.1.2 (under three
  days old, no provenance attestation), which the hold waited on,
  typescript-eslint 8.76.0 (six days) and eslint-plugin-jsdoc 65.9.0
  (published that morning) for their rules and options, and
  `@es-joy/jsdoccomment` 1.2.13, which jsdoc asks for (`~1.2.13`);
  minimatch 11.0.19 and jsdoccomment 1.2.14, forced by no range, stayed
  at the cutoff.
- The split is by TIME, not by tool. A pull request answers for the
  dependencies it introduces — `dependency-review.yml`, diff-shaped,
  blocking. Everything already there is Dependabot's, continuously. An
  advisory that predates a pull request is not that pull request's doing,
  and gating on it would block innocent work for an event outside it —
  the same reason `Test (Node latest)` is not a required context.
- `fail-on-scopes: runtime` is the whole scope: only what reaches the
  device counts. The scope comes from the dependency graph, so nothing
  here maintains a prod/dev split — and Dependabot applies the same one
  natively, auto-dismissing development findings including `high` ones.
- `fail-on-severity: low`, never a raised floor. A threshold hides
  findings without recording that anyone looked. Measured 2026-08:
  `com.melcloud.extension` shipped four `moderate` advisories to the
  device while `--audit-level=high` reported green.
- A tolerated advisory is dismissed ON THE ALERT, with one of GitHub's
  reasons and a written justification. That beats the list this repo used
  to keep, for a structural reason worth stating: a dismissal has no
  existence apart from its advisory, so it CANNOT outlive its cause. The
  expiry machinery a separate list needs is machinery the separate list
  created. Verified 2026-08 — `com.melcloud.extension` already carried
  such a dismissal for `GHSA-6fx8-h7jm-663j`, predating the script that
  reimplemented it.
- Upstream advisories are NOT worked around in our code. No `overrides`,
  no defensive branch: a workaround is a permanent certain cost against
  a rare risk that is not ours, and it outlives its cause — upstream
  fixes, the workaround stays as invisible debt. If exposure ever looks
  serious, that is a decision to escalate, not to code around.
- `npm audit` is not the reference and never was: it counts one entry per
  package along a transit chain, reporting four advisories where the
  platform sees the one that exists.
- The general lesson, which cost ~600 lines: before building a mechanism,
  establish what the platform already does. Every property this repo
  built and defended — scope filtering, named exceptions, mandatory
  reasons, expiry — existed natively, and one of them had already been
  used here.

## Dependencies nothing imports

- `eslint-import-resolver-typescript` is load-bearing although no file
  names it: `importXConfigs.typescript`, which both presets extend,
  sets `settings['import-x/resolver']` to `{ typescript: true }`, and
  import-x loads the package from that name at lint time. Measured
  2026-09-07 with the package hidden: every import rule reports
  `Resolve error: typescript with invalid interface loaded as resolver`
  (the name falls through to the `typescript` compiler package, which
  is not a resolver) and every import goes unresolved. It stays in
  `dependencies`, since the lookup happens in each consumer's lint run.
  Pinned by a real run in `tests/unit/presets.test.ts`: a `.js`
  specifier standing for a `.ts` neighbour — the `nodenext` form every
  consumer writes — resolves, and a missing module still reports.
- The opposite case is a line to delete, not to keep for safety:
  `jsonc-eslint-parser` was declared here from the first commit while
  nothing under `src/` named it and `eslint-plugin-package-json`
  already carries it in its own `dependencies`. Removed 2026-09-07.
  The question for a dependency with no importer is whether a tool
  loads it by name from a setting the presets emit —
  `eslint --print-config` on any `.ts` file shows those settings — and
  the answer is measured by hiding the package, never inferred from a
  grep.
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

## Reusable-workflow blind spot

- A reusable workflow whose only proof is this repository is untested
  where it actually runs. The scripts resolve from
  `node_modules/@olivierzal/configs/scripts/…` with a `scripts/` fallback
  beside it, and this repo has no dependency on itself — so THIS repo
  exercises the fallback while every caller exercises the primary path.
  A defect on the primary path is invisible from here, and one shipped:
  a job that skipped the install passed here and died at exit 127 in
  every caller.
- `tests/unit/workflow-script-resolution.test.ts` holds both halves —
  every job reading the package path installs, the set of such jobs is
  named so the assertion cannot pass over an empty set, and `files`
  carries the directory callers read. Static, because no run from here
  could ever fail.
- Since 6.1.0 the reusables reach `.github/actions/setup-node-and-install`
  through `$/`, GitHub's self-repository syntax (2026-07-30: a `uses:`
  starting with `$/` resolves in the repository that DEFINES the
  workflow, at the commit that is running, no checkout needed; GitHub.com
  only, runner 2.336.0 or newer — the hosted runners every caller uses
  qualify, GitHub Enterprise Server does not), so a
  caller carries no copy of the action and the former blind spot — a
  caller that never copied it — is gone. `./` in a reusable resolved
  against the CALLER's checkout, which is why every repository carried
  a byte-identical copy and why zizmor's `self-repository` audit flagged
  each such line; a copy left behind in a caller is inert.
- `reusable-docs.yml` and `reusable-publish.yml` (5.0.0) are the
  release-only reusables, derived from the four identical files the
  libraries carried (one dead env entry fewer), and they sit squarely
  in this blind spot: this repo builds no docs site and publishes once
  per release. Two mitigations, neither a proof. `publish.yml` here calls
  `reusable-publish.yml` through `$/`, so that path runs on every
  release of this package — the caller's shape exactly, minus the
  scoped install. `reusable-docs.yml` takes `dry-run`, which builds and
  packs without deploying, so an adopter dispatches it by hand and
  watches the build half before a release reaches the deploy half. What
  stays unproven from here is the deploy half and the `npm` environment
  on a caller, until its first release through the reusable — the
  residual risk of a release-path reusable, stated rather than hidden.
  `tests/unit/reusable-release-workflows.test.ts` holds the shape the
  callers depend on: the call surface, the environments and grants, the
  dry-run gate and the dogfood reference.
- The release judges the commit it publishes (9.0.0,
  `scripts/check-release.sh`). Nothing in the publish job looked at the
  code again: it installs without scripts, packs and publishes, and
  `prepublishOnly` never runs for a tarball, so what stood behind a
  release was the habit of cutting it from a green default branch. The
  guard is the first command of the job, right after the install its
  script is read from: the LATEST run of the caller's `ci.yml`, of the
  default branch itself, for the release's commit, must have succeeded.
  The latest, so that a commit whose CI has failed since is not
  released. `reusable-docs.yml` holds the same step at the head of its
  build job, so a release that is not published does not publish its
  documentation either.

  Five things are read on each run, the query naming the commit alone,
  because the platform's listing answers for more than the branch it is
  asked for (measured 2026-11-23 on public repositories). Its `branch`
  filter goes by name: a pull request from a fork whose branch is called
  `main` is listed under `main`, `head_repository` naming the fork, or
  `null` once it is gone (vitest-dev/vitest, eslint/eslint). And a pull
  request headed by the default branch, into another branch, gives runs
  that carry that branch's name, its tip and the repository itself,
  while they judge the merge into the other branch
  (ant-design/ant-design, "merge master into feature"): only their
  `event` tells them apart. Hence the commit, the workflow file, the
  branch, the repository and the event.

  A verdict that is not in yet is waited for, eight minutes at the most
  (thirty-two reads, fifteen seconds apart), whether the run is still
  going or not listed yet. The first design failed at once with the way
  out, and the releases themselves refused it. Of the 145 releases the
  five libraries published from 2026-08-15 to 2026-11-23, 119 went out
  while the run of their commit was still going and then succeeded, 3
  before that run was even listed (2, 4 and 68 seconds early), 19 after
  a green run; the guard would have refused the 4 others, 2 cut on a
  failed run (api-core v1.0.0, homey-kit v9.0.0) and 2 whose run failed
  afterwards (configs v4.3.0 and v7.1.0). The CI of the eight
  repositories takes two minutes at the median and 391 seconds at the
  most (the last thirty green runs of each `main`). A commit still
  without a run after the wait never had one coming: a tag on a commit
  the default branch never held, or a commit the Dependabot lane merged,
  whose push raises no workflow and which the daily run judges.

  A prerelease may be cut from any branch of the repository, on any
  event: the latest run that names its commit must have succeeded, and a
  branch has such a run once it has a pull request. The rule is not a
  courtesy: melcloud-api cut nine alphas in July 2026 from `release/…`
  and feature branches, never from `main`, and none of those commits has
  a CI run at all. Its alpha flow gains one step, a pull request on the
  branch (a draft will do), and is rewritten at its adoption.

  The guard asks its callers for no grant. The first draft claimed
  `actions: read`, which made every caller change and the release a
  major for that alone; the runs of a public repository are served to a
  token that does not hold it, which the rehearsal measures on every run
  (its job holds `contents: read` and nothing else). A private caller
  would be refused, and the job would then have to claim the grant.

  The script is proven four ways, none sufficient alone. Against a
  stand-in GitHub (`tests/github-stub.ts`): thirty-seven mutations of
  the rule, each killed by the suite, and the request timeout alone has
  no test (no cheap one exists). In the workflows' shape
  (`reusable-release-workflows.test.ts`): the step right after the
  install, holding an environment and a script and nothing that softens
  the verdict, thirteen mutations killed. For real on every pull request
  that touches it (`release-guard.yml`): it must name the default
  branch's latest CI run, read there by another route, and agree with
  its state, then refuse the pull request's own head for want of a run;
  both by their reason, so that a guard that reads nothing fails. And in
  each caller before any release: the docs dry run dispatched after an
  adoption starts on the same step, under the caller's own token.
  Weighed and left: replaying the checks in the publish job. It would
  restate what `reusable-ci.yml` runs in a second place, where the two
  could drift, and its bar would be lower (no Sonar read-back on a
  `release` event).

## Commands

- The apps' twins — `reusable-homey-validate.yml`,
  `reusable-homey-publish.yml` — were derived here (2026-09-14) and
  moved to homey-kit 6.1.0 before this package's 6.0.0 shipped them,
  with `ios-floor-watch.yml`: Homey process belongs with the Homey
  package, and a change to it then costs three adoptions, not seven.
  What this package keeps is the rule that makes the move safe:
  `check-pins.sh` polices `OlivierZal/homey-kit` as a two-channel
  package exactly like itself.
- `check-declarations.sh` (8.6.0) is the third verifier the check job
  reads out of the package, beside the pins and the coverage leg: the
  tsconfig overlay above states the program, the script proves the
  program reaches every own `.d.ts` the main program loads and that the gate runs it. Its
  suite drives it through `DECLARATION_FILES` (the fixtures have no main
  program to list) and `TSC` (this repo's compiler), so the resolution and
  the file listing it asserts on are the real ones.
- `check-lock.sh` (8.12.0) is the fourth: it reads the lock and fails
  on a prerelease no manifest names exactly, the root's or a
  dependency's, as the lock restates them. A named prerelease is a
  decision: a library's alpha in the consumer that tries it, the
  `@emnapi` beta `@rolldown/binding-wasm32-wasi` asks for by its
  version. One a range admitted is whichever was newest the day the
  lock was written (a nightly, younger than the seven days Dependabot's
  `cooldown` waits), and `npm ci` says nothing of it — the TypeScript
  nightly of the 8.12.0 entry (Plugin triage) is the case that brought
  the check, which npm 10's `npm ci` installs and npm 11's leaves out.
  A name counts when the manifest that writes it is itself settled: the
  repository's, a release's, or a prerelease so named in turn. Without
  that, two prereleases a range picked vouch for each other — `vitest`
  and `@vitest/coverage-v8` name each other at their own version, betas
  included, and all eight manifests hold the pair on carets (found in
  review, before the release). The eight committed locks hold no
  prerelease at all (2026-11-21), so it costs nothing until it has
  something to say. The answer then is the lock's previous entries for
  the dependency `npm ls --package-lock-only` names (`npm explain` does
  not find an aliased entry), or the prerelease written down at an exact
  version; never an exemption in the script.
  Since 9.1.0 it proves a second thing: every package the lock installs
  from a registry carries `integrity`. Without it the entry is a version
  and nothing more, npm installs what the registry answers for that
  version, and nothing ever writes the digest back: not `npm ci`, which
  stays green and leaves it out of the hidden lockfile too, and not
  `npm install`, with or without `--package-lock-only` (measured
  2026-12-01, npm 10.9.8 and 11.20.0). npm drops the field itself, the
  day it writes a lock from a `node_modules` whose hidden lockfile is
  gone: each package already there keeps its version and loses the rest
  (same measure). Two locks were in that state, each from a single
  commit: melcloud-api since 2026-03-15 (367 entries then, 64 left) and
  homey-kit since its first (339, then 83), both healing one bump at a
  time; the six others held none. Their repair is the remedy the script
  prints: the `resolved` and the `integrity` the registry publishes for
  the exact version (`npm view <name>@<version> dist`), written after
  `version`, each of the 145 confirmed by another lock of the family
  that records the same package at the same version. A link and a
  bundled package are the two entries with no digest of their own to
  ask for.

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

## Plugin triage — evaluated once, here

Every verdict below answers to the criterion this file opens with: the
practice a rule holds decides, and a site count, many or none, is a
measure beside the reason.

Whole-plugin verdicts, held to the same bar as rules: strict adoption
(everything adopted runs at `error`), refusals recorded with their
reason, re-evaluated when the reason expires.

The rule tables carry an AUDIT LEDGER: `src/eslint/audited-versions.ts`
names, per rule-bearing package, the `major.minor` its release notes
were last read against, and `tests/unit/audited-versions.test.ts`
fails the moment an installed plugin's `major.minor` leaves it (a
patch bump passes). Dependabot moves the pins without anyone reading
what a minor added — a new rule, a new option, a widened default — so
the tables were drifting behind the tools running them. A red minor
bump is therefore a human's to settle: read the release notes, adopt
or refuse what they add in the tables, move the entry in the same pull
request. The ledger opened 2026-09-14 on the versions installed that
day, with the bumps of the day read for rules and options
(typescript-eslint 8.69 `no-misused-promises` → `flagUnions: 'all'`,
adopted; 8.70 `no-generated-empty-object-type`, arriving through
`strictTypeChecked`; @eslint/css 2.0 `use-baseline` now checking
CSS-wide keywords and duplicate `@keyframes` selectors, behaviour only;
@eslint/json 2.1, perfectionist 5.11, eslint 10.10, jsdoc 64.3–64.4 and
package-json 1.8.1 adding nothing to configure); every other package
sat on the version the 5.0.0 triage read. A FULL reading followed on
2026-09-15 — every rule of every installed plugin against the tables,
not only the release deltas: 1,334 rules, of which 160 unconfigured and
72 deprecated-but-referenced (all `off` through eslint-config-prettier),
judged one by one, each verdict measured by a real run on melcloud-api
and com.melcloud and challenged by two independent re-readings before
it entered the tables — 30 rules adopted or tightened, six refusals
recorded at their rule sites, the rest refused as owned by TypeScript,
Prettier or another rule. The ledger's versions did not move. That
last clause was re-measured in FULL on 2026-09-27 (7.0.0): seven
repos, 533 files, 253 candidate rules — every unconfigured rule of
every installed plugin enabled at its defaults over each tree, then
adversarially verified — and 13 had no owner at all. ADOPTED, each at
`error` with its reason at the rule site: `no-restricted-exports`
(`then`), `@typescript-eslint/no-restricted-types` (`Date`, the type
half of `unicorn/prefer-temporal`), `prefer-enum-initializers`,
`no-proto`, `no-iterator`, `no-unnecessary-qualifier`,
`capitalized-comments` (fixed by hand, never by its fixer, which is
unsafe on identifiers), `import-x/no-commonjs`, the four
`eslint-recommended` rules the JS config files had no owner for
(`no-var`, `prefer-const`, `prefer-rest-params`, `prefer-spread`),
`vitest/prefer-mock-return-shorthand`, `vitest/prefer-todo`,
`import-x/extensions` (app preset only; TS2835 owns it under
`nodenext`) and the `package-json` verdicts of the ownership section
below. REFUSED, with the reason: `strict` (owned by
`unicorn/prefer-module`); `no-div-regex` (taste); `max-lines` — a
file's length measures nothing the family holds code to: what makes
code hard to follow is a long function, deep nesting, branching and
statement count, each capped in production code (`max-depth` 3 and
`complexity` 10 below ESLint's defaults, `max-lines-per-function` 50
and `max-statements` 10 at them, the two length caps lifted in the
test block), while a module's boundary follows cohesion, and a cohesive module split to meet a number exports
its private helpers as a cross-module surface for the same lines
(com.melcloud's verdict on `settings/index.mts`, 2026-09-14); ESLint's
own docs grant there is no objective maximum; `vitest/require-hook` —
it cannot tell setup code from a suite factory, a top-level call that
registers `describe` blocks, which is how the kit's contract kernels
run, so holding it needs an `allowedFunctionCalls` list of the kit's
factory names here, every new kernel a configs release;
`import-x/max-dependencies` — the count follows how imports are
spelled, not what a module depends on: it counts distinct specifiers,
so one barrel weighs 1 however many modules sit behind it while the
same names taken from their own modules weigh one each, and
`ignoreTypeImports` drops not only `import type` but every
`export … from` and dynamic `import()` (4.18.1); a cap would reward
routing imports through a barrel, not fewer dependencies (these three
re-reasoned 2026-11-20 and carried by the ledger: a site count, many
or none, decides no rule);
`unicorn/no-missing-local-resource` on TypeScript and
`jsdoc/imports-as-dependencies`, inert by construction; the
`unicorn/consistent-boolean-name` split, a live off at its rule site:
what it adds over `naming-convention` is boolean-returning functions,
and a boolean return makes no predicate (actions answering whether
they acted keep their verb, predicates already read as questions;
measured 2026-11-20); `package-json/require-devEngines` (no options schema
to shape it); `package-json/restrict-top-level-properties` (a
corpus-derived allow-list). A refusal of a rule no preset turns on
lives in `src/eslint/refused-rules.ts`, never as an `'off'` line (the
refusal doctrine under Process).
vitest 5 (the runner, read the same night) moved two defaults the
tables answer: `clearMocks` is now true, so the five library configs
drop their restatement, the three apps drop their hook-level
`vi.clearAllMocks()`, and `vitest/no-restricted-vi-methods` keeps them
out; `toThrow('')` now matches any message, so a `no-restricted-syntax`
selector in the test block refuses the vacuous argument. The peer
floor stays `vitest: '>=4'` until the next major names 5.
unicorn 75 and jsdoc 64.5 were read on 2026-09-17 (6.4.0). unicorn 75
adds twenty rules; of its ten JS/TS ones, eight are in `recommended`
(`true` or `'unopinionated'` in the rule metadata, both of which the
preset enables) and arrive with the bump (`no-async-iterator-callback`,
`no-unused-builtin-method-return`, `no-unused-iterator-helper`,
`no-useless-set-construction`, `no-using-resource-escape`,
`prefer-combined-guards`, `prefer-iterator-zip`,
`prefer-temporal-conversion`) arrive with the bump, measured at ZERO
findings across the eight repositories. Two were recorded here as
arriving and never did: `prefer-json-import` and
`prefer-uint8array-hex` ship `recommended: false` in 75 AND 76 (re-read
2026-09-27), so the zero this entry once claimed for them was never
live. Both now sit in the refusal ledger (`src/eslint/refused-rules.ts`)
with their reasons — `prefer-json-import` as DOMAIN (neither tsconfig
base sets `resolveJsonModule`, and the rewrite to an import attribute
changes resolution, caching and error timing, which is why unicorn keeps
it opt-in), `prefer-uint8array-hex` as FLOOR (`Uint8Array#toHex` is a
Node 26 API and the device runs 22). Two more refusals of that
plugin's opt-in rules were corrected in the same pass and live there
too: `no-keyword-prefix` is NOT owned by `naming-convention` as the
old `off` claimed — the family's option checks formats and boolean
prefixes, never a forbidden prefix — and is refused as VOCABULARY (87
sites would fire, `newSettings` ×29, `className` ×8, the DOM's own
property); `no-manually-wrapped-comments` is refused as CONFLICTING,
not as noise: its fixer JOINS a wrapped group into one `//` line
without reflowing it (read in the rule source), which would destroy the
print-width convention on every `--fix` run. The CSS
half does NOT arrive: the `cssBlock` enumerates unicorn's CSS rules
instead of extending its preset, so each was judged on what it can
CATCH here (measured over the three settings stylesheets the same day):
`no-deprecated-css-features`, `no-duplicate-css-selectors`,
`no-duplicate-font-family-names`, `no-invalid-media-features`,
`no-unknown-css-annotations` and `no-unknown-pseudo-selectors` adopted
— the last with `allow: ['::-webkit-details-marker']`, the one
pseudo-element the three pages need to hide a `<summary>` marker on the
WebKit the floor admits, an allowance that leaves every other unknown
selector caught. REFUSED, each with its reason:
`prefer-media-feature-range-syntax` (no `@media` exists in the family's
CSS, and the range syntax is Baseline 2023 against the block's 2022
floor knob — an adoption that would argue with `css/use-baseline` the
day @eslint/css dates it), and the three nesting rules
(`no-nesting-with-mixed-specificity`, `no-redundant-nested-style-rules`,
`no-unscoped-css-nesting-selector`) — the floor admits no CSS nesting
and the corpus contains none, so they are inert; they re-enter with the
floor, which `ios-floor-watch` already guards. (unicorn 77 moved that
whole CSS half to `eslint-cssicorn`; the 2026-10-09 reading below
carries both sets forward under their cssicorn ids, the refusals in the
ledger at last.) unicorn 75 also WIDENED
five rules the tables already carry, and the widest of them had to be
BOUNDED (6.4.1): `prefer-ternary` learned flat return statements, and
at the preset's `always` default it rewrites a guard clause — `if (x
=== undefined) { return a } return b` — into a multi-line ternary,
which is exactly the shape `unicorn/prefer-early-return` exists to
produce, undone. Measured over the eight repositories: `always` reports
54 sites and its autofix mangles real early returns (melcloud-api's
`mergeHomeReportChunks` and `mergeHourlyChartResults` were the
evidence); `only-single-line` reports 20, each a one-line ternary that
reads better as one. The tables pinned the bounded form until 6.6.0
(below). The other four
(`prefer-early-return`, `prefer-minimal-ternary`, `no-immediate-mutation`,
`prefer-continue`) bit real code as they should: `no-immediate-mutation`
saw a conditional push in this repo's own suites, fixed rather than
configured away — and the flat return `prefer-ternary` had rewritten
here under `always` went back to a plain boolean chain with 6.5.0. jsdoc 64.5 adds one rule, `ts-ban-ts-comment`,
REFUSED: `@typescript-eslint/ban-ts-comment` owns that policy under the
tool-ownership rule, and the family carries no `@ts-` directive
anywhere in `src` (measured); 64.5.1/64.5.2 only make the `typescript`
peer optional again.
The September releases were read on 2026-09-22 (6.5.0), each measured
over the eight repositories with the version under test PROVEN to be
the one the preset resolves (the recipe below says why that proof
exists). unicorn 76 adds no rule: three opt-in options and two
widenings. `no-break-in-nested-loop`'s `checkContinue` and
`prefer-combined-guards`' `checkCompoundConditions` measured at zero
sites and are adopted as latent guards (a count for a reason: 10.0.0
re-reads both, below); `no-immediate-mutation`'s
`checkConditionals` measured at ONE site — api-core's ordered policy
builder — and is REFUSED at the rule site: the conditional spread it
asks for is no clearer than the guarded `push` it replaces and, in
TypeScript, unfixable by the rule's own admission. The widening of
`prefer-logical-operator-over-ternary` to boolean-literal branches
costs seven auto-fixable sites family-wide (one here, fixed; homey-kit
2, com.heatzy 1, com.melcloud 2, api-core 1 — each adoption PR carries
its own). The `prefer-ternary` bound was RE-MEASURED rather than
carried: 76's readability boundaries skip a guard only when the merged
values hold a ternary, a block or a multiline literal, so `always`
still adds six guard-clause flattenings over the seven consumers —
`only-single-line` stood, until 6.6.0. `prefer-minimal-ternary` gained an autofix,
adopted under the fixer doctrine above (the error determines the
correction). eslint 10.11 (a labeled `continue` now reaches
`no-unsafe-finally`; `new-cap` and `object-shorthand` refinements the
tables do not configure), package-json 1.9 (`restrict-dist-tags`,
adopted with an EMPTY allow-list — a dependency is a version, never a
tag) and html-eslint 0.66 (the three rules the app preset configures
moved into `@html-eslint/core`, ids unchanged, the presets suite
green) complete the delta. `yml/no-boolean-key` (3.7, in neither
preset, missed by the full reading) enters at `error` at zero sites —
the `yml/yaml` language reads YAML 1.2, so a workflow's `on:` stays
text. The
rule-bearing patches (jsdoc 64.5.4, typescript-eslint 8.70.1,
perfectionist 5.11.1) rode along at zero findings. `unplugin-swc` 2.0
(drops Node 18, below the family floor) is not rule-bearing and lands
through Dependabot.
Both September verdicts were RETURNED on 2026-09-23 (6.6.0), on the
owner's challenge and on re-reading the evidence. `checkConditionals`
is adopted: the base rule was already at `error` and its rewrites had
been made, so refusing the extension because one site would move was
inconsistent with strict adoption — and the site, api-core's ordered
policy builder, rewrites safely into one literal that shows the order
at a glance (the fixer's abstention in TypeScript concerns the autofix,
not the resulting code; the explicit array annotation keeps contextual
typing). `prefer-ternary` returns to the preset's `always`: the 6.4.1
evidence was unicorn 75's nested-ternary defect, which 76's readability
boundaries fixed; the 6.5.0 re-measurement judged the fixer's raw
output rather than the formatted result every adoption produces
(`format:fix` follows `lint:fix`); and the `prefer-early-return`
argument conflated a guard before a long body with a two-way value
selection, which is a ternary's job and what the family already asks
of `prefer-minimal-ternary` at its stricter setting. Measured cost:
one site for the option, nine for `always` across the seven consumers,
every one auto-fixable. The bound was a preference, and a preference
is not worth a configuration defended release after release; the
presets suite now pins `always` and the boundary it relies on.

The 2026-09-29 releases were read the same way (7.0.1).
typescript-eslint 8.71 adds `no-unsafe-enum-assignment` (type-aware,
`recommended: strict`), which `strictTypeChecked` turns on by itself:
measured at zero sites over the eight repositories with the version
under test, and it can find nothing here — under `erasableSyntaxOnly`
only a `declare enum` can exist and the family declares none; the four
fixes (`unbound-method` on `this: void` class properties,
`no-misused-promises` on a return outside a function, a stable
`switch-exhaustiveness-check` order, a clearer
`no-unnecessary-type-assertion` message) rode along at zero findings.
jsdoc 65 is a major for one hardening: `check-indentation` now also
reports a missing space after the asterisk (`allowNoSpaceAfterAsterisk`
restores 64). The rule was in neither preset nor table, so the hardening
changes nothing here, but it was measured before being left out. At its
default it forbids ANY indentation after the asterisk: 18 sites in
api-core and melcloud-api, 15 of them the continuation lines of a `1.`
or `-` item indented to the item's content column — the layout Prettier
itself produces for a Markdown list (`--parser markdown` indents a
wrapped `-` item by two and a `1.` item by three), and the one typedoc
renders as the family's docs. The owner's challenge ("odd that the
maintainer forbids something legitimate") led to its option:
`allowIndentedSections` keeps tags and the first line flush and lets
sections indent — the right cut — and clears 17 of the 18, yet still
reports a well-formed nested list whose items carry an inline `{@link
…}` (api-core `src/resilience/index.ts`; reproduced, the same block
passes with the inline tags removed). REFUSED, class `conflicting`, in
the ledger, until the rule follows Markdown structure; the
`check-line-alignment` `-any` tag selector is moot under the family's
`never`. The wait was short: jsdoc 65.1.0 fixed that very false
positive (#1786), and the 2026-10-09 reading below adopted the option.

The 2026-10-09 releases were read the same way (7.1.0), every
candidate measured over the eight repositories with the new version
installed in an isolated probe directory before any verdict, and each
verdict read through two lenses (doctrine, skeptic) whose two
disagreements are recorded below. eslint 10.12 and typescript-eslint
8.71.1 configure nothing: no rule, option or default moved (294 and
137 rule files; `@eslint/js` and the typescript-eslint presets
byte-identical), and every touched rule measured identical old/new —
`no-unused-vars` now reports a merged `const` + `type` whose
unexported value half is used only as a type, the one change that can
add findings, at zero sites because the family's `erasableSyntaxOnly`
idiom exports both halves. The two unconfigured core rules the minor
touched earned ledger rows instead of the prose they had: `new-cap`
and `consistent-return`, class `conflicting`, because the house's own
rules forbid the only edits that would satisfy them
(`naming-convention` mandates camelCase on the constructor PARAMETERS
`new-cap` reports; `switch-exhaustiveness-check` forbids the `default`
branch `consistent-return` wants after an exhaustive `switch`) and the
real cases are the compiler's (TS2351/TS2348, `noImplicitReturns`).
unicorn 77 is BREAKING for the app preset: its eleven CSS rules moved
to `eslint-cssicorn` (same author, first release 0.1.0 of 2026-10-03)
and survive in unicorn only as deprecated stubs that lint nothing and
REJECT their options — the `allow` on `no-unknown-pseudo-selectors`
would have killed every app lint at config load, the six option-less
ids gone silent. The `cssBlock` now loads cssicorn and enumerates it
the way it enumerated unicorn's CSS half: the seven ids rewritten,
`lowercase` (six `currentColor`, fixable) and
`no-redundant-longhand-properties` (one `column-gap`/`row-gap` pair
that is `gap`) adopted on their merits, nine more at `error` at zero
sites over the twelve app stylesheets, and the five floor-bound rules
— the three nesting rules refused in prose on 2026-09-17, their
`no-declarations-after-nested-rules` sibling,
`prefer-media-feature-range-syntax` — in the ledger at last, class
`domain` and `owned` by `css/use-baseline`, scoped to `**/*.css`.
unicorn 77 also puts `no-asterisk-prefix-in-documentation-comments` in
`recommended`: 1,633 doc blocks whose fixer would undo
`jsdoc/require-asterisk-prefix`, so the ledger entry became what the
doctrine says it must — a LIVE `off` at its rule site. Its twenty
other new recommended rules (CSP `<meta>` directives, SRI, `Intl`
options, property descriptors, `Response` options, Temporal
arithmetic, passive-listener `preventDefault`, `JSON.stringify` of a
`Map`, `URLSearchParams(fullUrl)`, `TextDecoder` streaming…) arrive at
zero sites, syntax-only and type-aware; `no-unnecessary-parameters`
arrives at 14 real ones — 13 test-helper factories whose option no
caller ever exercised and heatzy-api's `#requestData` `method`, always
`'get'` — paid by hand in the adoption pull requests (the fixer is
JS-only; this repo's two are fixed here); three widenings cost what
they should (`prefer-default-parameters` 22 suggestions on 16 lines,
six of them null-bearing wire fields where a default parameter would
change behaviour and keep their `??` under a described directive;
`no-unnecessary-array-flat-map` 10 hand rewrites — the family's lint is
type-aware, a syntax-only probe sees 7; `prefer-single-object-destructuring`
3, fixable); `no-leading-empty-lines` (new, every language) is a live
`off` as REDUNDANT, Prettier never leaving a blank first line on any
surface the family formats; `prefer-combined-guards` gains
`checkMultiStatementBodies` as that rule's second latent-guard option;
`prefer-simplified-conditions`' new `negatedConditions: 'expand'` stays
at its default — `expand` is the De Morgan rewrite the family refused
with eslint-plugin-de-morgan, three com.melcloud sites of exactly that
shape. The language presets 77 adds
(`recommended-css/html/json/markdown/toml/yaml`) are NOT extended —
each would force live offs on external names (`filename-case` on
README/CHANGELOG/CLAUDE.md and Homey's `.homeycompose` ids, 99 sites;
`name-replacements`), inflate 18 one-line CSS section labels
(`single-line-block-comment-style`) and re-assert rules they ship off
while the family runs them — EXCEPT `recommended-yaml`, the one legal
shape for YAML: ESLint (10.11 already) refuses an enabled rule whose
`meta.languages` lacks the block's language, so unicorn can reach
`**/*.yml` only through that preset, and the YAML block extends it with
the hollow `expiring-todo-comments` restated, `filename-case` with
`directoryRoots: ['.github/ISSUE_TEMPLATE']` (GitHub's mandated folder
— the exemption that IS the constraint; `ignore` would skip the whole
file — leaving four real renames in heatzy-api and melcloud-api) and
four live offs: `name-replacements` (vocabulary: `docs.yml` ×4 and
`reusable-docs.yml`, a reusable pinned by path), `no-zero-fractions`
(owned by `yml/no-trailing-zeros`, a strict superset),
`empty-brace-spaces` and `no-leading-empty-lines` (Prettier).
eslint-config-prettier stays OUT of that block: its unicorn offs are JS
verdicts and would silence `number-literal-case`, which Prettier does
not own on YAML. Per block, four zero-cost rules the presets leave off
enter at `error`: `prefer-escaped-irregular-whitespace` on JSON (the
twin of the core and yml irregular-whitespace verdicts; two fixable
sites in com.melcloud) and `no-loss-of-precision` on JSON and CSS,
`no-empty-link-text` and `no-javascript-url` on Markdown; and the
measured refusals became scoped ledger rows — `key-name-casing`
(vocabulary on JSON, 357 external keys; owned by `yml/key-name-casing`
on YAML, where it duplicates the four-case table), `comma-spacing` and
`indent` (REDUNDANT, Prettier), `filename-case` on JSON and Markdown
and `name-replacements` on HTML (vocabulary),
`single-line-block-comment-style` on CSS (conflicting). The HTML half
of `recommended-html` was finished on 2026-10-12, after the owner asked
whether 77 brought only cssicorn: seven rules the 2026-10-09 reading had
not judged one by one enter the HTML block at `error`, each at zero
sites on the five live pages (`consistent-compound-words`,
`no-abusive-eslint-disable`, `no-conflicting-constraints`,
`no-ineffective-csp-directives`, `no-invalid-integrity`, `prefer-https`,
`relative-url-style`), and `no-missing-local-resource` is a scoped
ledger row (domain: the `index.js` each page references is esbuild's
output, absent from the tree — 5 sites, all of them that). The 2026-10-14
simplification wave then flattened the preset fragments: every block is a
plain `ConfigWithExtends` object the preset's one `defineConfig([...])`
resolves (the inner `defineConfig([{ … }])` wrappers added a level the
outer call redid, and the `name` labels they generated are read by no
lint result), the two main blocks take `naming` and inline their
`sharedMainRules` options, `configTsBlock` reads the one `configFileGlob`
the `devDependencies` lists spell too, and `yamlBlock` is a constant with
the family's single eleven-key step order (the apps' seven-key list was a
subsequence that policed nothing differently on their corpus). The YAML block
was never parser-based, whatever this reading's brief assumed:
`ymlConfigs.standard` has carried `language: 'yml/yaml'` since
eslint-plugin-yml 3.0.0, and yml 3.9 itself is types-only (#675,
`exactOptionalPropertyTypes` on the configs; 30 rules, zero schema
diffs), a ledger move. perfectionist 5.12 configures nothing (23
rules, schemas, defaults and messages identical, 569 files
byte-identical old/new); its one behaviour change makes the fixer
honour a described `eslint-disable` directive — the form
`require-description` mandates — where 5.11 moved the pinned member
with the directive riding along (reproduced). Three pre-existing rules
the ledger had never decided were settled: `sort-arrays`, class
`domain` (options-only by design, 939 order-bearing sites at the
widest selector); `sort-decorators`, class `conflicting` (TC39
decorators compose bottom-up, and the alphabetical fixer would fire
`syncDevices`' observers before `classicUpdateDevices` patches the
models, in three melcloud-api stacks); `sort-jsx-props` ADOPTED at
`error` as a latent guard — zero JSX files, but the TS blocks' globs
reach `**/*.tsx` — where the skeptic lens read a `domain` refusal: the
doctrine's own sentence that absence of a use case is not a refusal of
a practice decided it, as it did for `prefer-rolling-workspace-spec`
(first disagreement). package-json 1.10 adds one rule,
`require-package-json-export`, ADOPTED at `error` in the shared table:
the manifest subpath Node hides once an `exports` map exists, which
the four libraries export by hand and two assert in tests — and which
this package had forgotten (its one site; fixed by hand, since the
suggestion appends out of the house path order; `order-properties`'
one-report-per-file change is a no-op behind the formatter's live
off). jsdoc 65.2 re-opened the 2026-09-29 refusal: 65.1.0 fixed the
very false positive the ledger cited (#1786, the section-indent reset
now anchored to a line-start block tag; reproduced old → new on
api-core's `src/resilience/index.ts` and on a fixture), so
`check-indentation` with `allowIndentedSections: true` measures ZERO
over the eight repositories — on 65.2.1 and again on the 65.2.4 that
landed, the three patches between them touching
`no-undefined-types`, `convert-to-jsdoc-comments` and CRLF handling
only — and enters `jsdocRules` with the default's refusal recorded at
the rule site (18 sites, 15 of them Prettier's own list layout);
`check-syntax` enters the ledger as owned by `jsdoc/no-types` (with
`check-tag-names` closing the typed tags; its new fixer would write
the `[name]` form `no-defaults` refuses); `check-alignment`'s new
`ignoreEmptyLines` is not taken, the blank line it would hand to a
formatter being already an error under `require-asterisk-prefix`;
`check-param-names`' fixer now moves a same-line `*/` to its own line,
strictly better under the family's unattended `--fix`; `require-tags`
stays unconfigured — the skeptic lens asked for a `domain` ledger row,
the doctrine's precedent for an options-only rule the family declares
nothing for (`comment-content`, `string-content`, `id-match`) is
deletion, and the doctrine lens was followed (second disagreement).
`npm update source-map-js` (lock only, GHSA-68fv-2mgg-jv7q) rode
along. Dependabot never carried this bump as one pull request: the
`eslint` group's #132 held jsdoc 65.0.1, package-json 1.10.1 and
perfectionist 5.12.1 and was red on the audit ledger by design, and a
human commit on a Dependabot branch is refused by the Sonar gate — so
the seven moves land in one hand-made pull request.

The 2026-10-14 releases were read the same way (8.1.0), measured with a
pack of this package installed in the seven consumers and, for the rules
no preset turns on, a probe config extending each repository's own (the
CLI `--rule` flag cannot: it reaches every language block, so unicorn's
rules fail on the YAML one and cssicorn's on the TypeScript ones).
unicorn 78 adds two opt-in rules and widens four: `no-repeated-call-wrappers`
ADOPTED at `error` in the shared table (one site, an api-core test helper
every caller wrapped in `new URLSearchParams()` — the indirection the
simplification hunt removed by hand elsewhere);
`no-unnecessary-default-arguments` REFUSED in the ledger, class
`conflicting`: 69 sites, every one in a test, where a fixture's default
moving must not silently change what a test exercises — the author's own
reason for keeping it out of `recommended`. The widenings cost what they
should: `prefer-default-parameters` reads `??`/`||` fallbacks of
parameters (5 sites, all `groupId ?? driverId`-shaped, fixed as
destructuring defaults; its new `checkFallbackExpressions` stays at the
default `true`) and handles nullable fallback types, which retires the
six `eslint-disable` lines the family carried for exactly that false
positive; `no-negated-condition` reaches `&&`/`||` chains (7 sites,
fixed); `prefer-combined-guards` combines non-literal exits under type
information (1 site); `prefer-minimal-ternary` ignores formatting
differences (1 site). Rules no longer skip code that carries comments —
zero new sites over the eight repositories. `prefer-ternary`'s
`checkVaryingBase`/`checkComputedMemberAccess` stay at their `false`
default: `(test ? a : b)(value)` is not a shape the family writes.
eslint-cssicorn 0.2 brings thirty rules: twenty-five enter the
`cssBlock` enumeration at `error` — twenty-one at zero sites over the
twelve app stylesheets, `consistent-property-order` at `order: 'alphabetical'` (47 sites,
fixable; an opt-in the family takes because it already sorts
everything a fixer can sort, and the alphabet is the house order —
the default Concentric list is knowledge a reader must carry), `prefer-individual-transform-properties` (5 sites by hand;
`translate`/`scale`/`rotate` are Safari 14.1), `require-prefers-reduced-motion`
(4 transitions by hand; the media query is Safari 10.1 and the motion
preference is an accessibility floor, not a taste), `no-redundant-functions`
(1 site, fixable) — and five go to the ledger: `prefer-nesting` and
`no-redundant-nesting-selector` beside the four nesting rules already
there (the floor ships no nesting), `prefer-light-dark` (`light-dark()`
is Safari 17.5) and `prefer-relative-colors` (relative colour syntax is
Baseline 2024 — Safari 16.4 shipped it, Chrome 119 dated it — so
`css/use-baseline` at 2022 refuses the output) as `owned` twins of
`css/use-baseline`, and `require-selector-scope` as `domain`: a Homey
settings page owns its document, its stylesheet has nothing to scope
against. jsdoc 65.3 is patches plus one option,
`no-unnecessary-type-assertion`'s `fixTypeChangingCasts`, for JSDoc casts
in JavaScript — nothing this TypeScript family writes. typescript-eslint
8.71.2 rode along.

The same day's html-eslint 0.67 and es-x 10.1 were read for 8.1.1,
measured the same way: zero new sites over the seven consumers. html-eslint
0.67 moves three rules into the plugin's core — `require-li-container`,
already live through `html/recommended`; `id-naming-convention` and
`no-restricted-tags`, both already enumerated in the `htmlBlock` (the
former at its `snake_case` default, which every id of the five app pages
follows) — so nothing new is judged, and es-x 10.1 adds four
`no-iterator-prototype-*` rules (`windows`, `chunks`, `includes`, `join`:
Iterator helpers proposals) that `restrict-to-es2023` turns on by
construction, above the webview floor by two editions. prettier 3.9.10
rode along. A table move and nothing else: a patch.

8.2.0 (2026-10-15) corrects two verdicts of the 8.1.0 reading, both on
the owner's challenge. `no-unnecessary-default-arguments` was refused
family-wide on a reason that only holds in tests; the rule now runs at
`error` in the main table — an argument restating the callee's default
couples the caller to a value it does not own, and the sources carried
zero sites — and is off in the test block, where the explicit value is
the scenario (the 69 sites), so the refusal lives at its rule site, not
in the ledger. `prefer-ternary`'s `checkVaryingBase` was left at `false`
with the claim that `(test ? a : b)(value)` is not a shape the family
writes — false: `prefer-minimal-ternary` has run with
`checkVaryingBase: true` since v72, so the family's ternaries already
take that shape, and an `if`/`else` with a varying callee was the one
form escaping it. The option is on; `checkComputedMemberAccess` stays
off on both rules for a tooling reason, not a taste — member names in
strings escape rename and find-references. Measured before adopting:
`no-unnecessary-default-arguments` at zero source sites over the eight
repositories; `checkVaryingBase` at one, heatzy-api's binding loop,
whose `if`/`else` pushed to one of two typed arrays — the fixer's `(test
? dropped : bindings).push(entry)` does not type-check (TypeScript
resolves a call on a union of array types against the intersection of
their element types), so the loop became two typed `filter` passes in
the adoption.

8.7.0 and 8.8.0 (2026-11-09) read import-x 4.18, html-eslint 0.68 and yml 3.10,
measured with a pack of the bumped tree in APFS clones of the seven
consumers: every clone's own lint stayed at zero (import-x's analysis
core rewrite included), then a probe config extending each repository's
own ran the candidates at their defaults. import-x's four barrel rules,
ported from eslint-plugin-barrel-files, split three ways.
`avoid-re-export-all` runs at `error` in the shared table: `export *`
publishes whatever a module happens to export, and the family's barrels
name every re-export (zero sites). `avoid-namespace-import` runs at
`error` in the shared table and `no-namespace`, its fixable twin, moves
from the library preset into the ledger as owned: the new rule exempts
`import type * as` by construction, which `no-namespace`'s `ignore`
globs cannot — a type namespace is erased and is the one way to name a
module's type (`mockModule<typeof HomeyLib>` in the three apps' tests,
since `consistent-type-imports` refuses a `typeof import()` annotation)
or to disambiguate same-name types across modules
(`types/classic-capabilities.mts`), twelve sites the pre-flight of the
adoptions surfaced after 8.7.0 had put `no-namespace` in the app preset
(8.8.0 corrects it the same day; 8.7.0 was never adopted). The one
documented VALUE exception — com.melcloud's dialect namespaces,
`import * as Classic/Home from '@olivierzal/melcloud-api/{classic,home}'`,
the consumption melcloud-api's own entries document — travels through
the new `namespaceImportAllow` knob, the `templateExpressionAllow`
shape: the rule holds everywhere and the exception stays with the
consumer that owns it. `avoid-barrel-files` and
`avoid-importing-barrel-files` are refused in the ledger as `domain`: of
the 27 barrels the first reports, twelve are `exports` targets — a
published package's entry point IS a barrel — fourteen the directory
barrels those entries re-export from, one com.melcloud's JSON import
seam; of the 425 imports the second reports, 331 reach a dependency's
entry point (vitest alone 228), the one path an `exports` map admits,
and the rest those same directory barrels. The premise — modules loaded
and unused behind a barrel — is void on both runtimes the family ships
to: Node loads a package whole through its entry, and every manifest
declares `sideEffects: false`, under which esbuild prunes what a webview
bundle does not reach. `no-rename-default` is refused as `domain`: it
takes a default export's binding name for the module's name, which
published plugins contradict (`plugin`, `_default` — eleven of its 13
sites are this package's own imports, and 4.18's aliasing admits only
the specifier's full word sequence) and which Homey's same-named
`api.mts` defaults make impossible to honour in a test consuming two of
them. `order`'s new `'top'` mode is `perfectionist/sort-imports`'
leading `side-effect` group, a ledger row at zero sites. `extensions`'
`checkSelfReference` is inert by construction (an app has no `exports`
map to self-reference through; the libraries run no `extensions`), and
the two new `whitelist`s name nothing here. html-eslint 0.68 changes
behaviour only: `lowercase` admits an uppercase `DOCTYPE` (Prettier
lowercases it on every page), `require-attrs` checks `value` once a
`conditions` clause matched (the block states none), and
`no-extra-spacing-text` gains `skipComments` on a ledgered refusal. yml
3.10's `max-len` is adopted in the YAML block at 80: Prettier never
wraps YAML (a plain, quoted or folded scalar, a comment and a `uses:`
line all survive a pass at any length), so nothing held YAML to the 80
columns every other file of the family keeps. Two exemptions, both
external constraints: `uses:` lines — one token by GitHub's grammar,
carrying Dependabot's same-line `# vX.Y.Z` comment that a folded scalar
would hide from both (84 of 147 sites) — and URLs (none yet). The 63
remaining sites fold in the adoptions: `>-` for prose and JSON inputs,
`|` with continuations for the shell in `run:` blocks, further breaks
in the multi-line `if:` expressions; this repository's 26 are in 8.7.0.

8.9.0 (2026-11-18) reads unicorn 80, measured on 2026-11-16 with a pack
of the bumped tree in APFS clones of the seven consumers — each clone's
own lint, then a probe config for the opt-ins — and every verdict then
put to an adversarial check: one refuter per ownership or redundancy
claim, and two advocates, one per side, on the contested rule. None of
the three new `recommended` rules is adopted; each is a live `off` at
its rule site, since the preset turns it on. `require-spread-parentheses`
is a `layout` rule Prettier already satisfies — its needs-parens adds
every parenthesis the rule wants and strips none, so only a node under
`prettier-ignore` escapes it, and the family writes none.
`prefer-regexp-exec` duplicates `@typescript-eslint/prefer-regexp-exec`,
the owner of exec over match since `regexp/prefer-regexp-exec` was
refused in 7.0.0: both report the common call, and the refuter's 82
shapes showed neither a superset — the owner alone takes string
patterns, boolean contexts and template literals, this rule alone a
receiver typed by a generic's string constraint (`T['name']`) — so the
gap is recorded at the rule site, at 0 sites, rather than paid for with
a double report everywhere. `prefer-options-parameter` is the contested
one, refused on practice: it bans `(subject?, options?)`, which WebIDL
and ECMA-402 use for `Response`, `Blob`, `TextDecoder` and every `Intl`
constructor, while the W3C TAG folds a SERIES of optional arguments into
the dictionary; its options object is any record type, so 10 of its 16
sites end on a collaborator, an adapter double or a data record; and
its remedy keys the dominant call (`createSettingStore`: 110 of 114
calls pass the seed alone or nothing) to spare the rare padded one. The
adoption advocate's case — 37 padded calls and two boolean traps gone,
every gate green after an api-core major and 233 hand edits — survived
its own scrutiny but rested on judging those keyed calls clearer, which
the platform's own design does not. Its `checkWithoutOptionsObject` only
adds reports to the same check, so it is refused with it, though TAG
§6.5 reads close to its text. `no-async-promise-finally` left
`recommended` in 80 and enters the ledger as owned by
`@typescript-eslint/strict-void-return`, which reports the hazard in
both spellings; the refuter found only callbacks whose type was made
void on purpose (a cast, a void overload, a JSDoc `@type`) escaping the
owner. `prefer-ternary`'s `checkNestedTernaries` stays off: 32 of the 35
rewrites it adds are rejected by `no-nested-ternary` and the other three
bury a ternary in a branch. The two new options that default to `true`
(`no-immediate-mutation`'s `checkCollections`, `prefer-smaller-scope`'s
`checkTypeAliases`) stay as they are, and `checkBufferDecoding` sits on
two floor refusals. The widenings cost one site over the eight
repositories, com.melcloud's error count (`prefer-minimal-ternary` on a
member chain), rewritten by hand in its adoption.

8.10.0 (2026-11-20) reads @eslint/markdown 9.0 and re-examines the
refusals that rested on a count, on the owner's principle: a rule
serves the code, so neither the absence of a violation nor their number
decides it — only whether the practice is right, without
overengineering. @eslint/markdown 9 moves nothing the Markdown block
configures: its rules declare `meta.languages`, `no-bare-urls` and
`table-column-count` GFM-only (the block's language), and
`table-column-count` leaves `recommended`, which the block never relied
on — it enables the rule by name, with `checkMissingCells`. The
unused-directive locations are remapped, and the fixes
(`no-missing-label-refs` after definitions, `no-missing-link-fragments`
keeping HTML anchor values, `no-reversed-media-syntax`, `no-bare-urls`'
`www` autofix, `require-alt-text`) measured zero sites old and new over
the 38 Markdown files of the eight repositories. The re-examination
returned one verdict. `@stylistic/max-len` is ADOPTED for comments, at
the print width: its 2026-09-15 refusal rested on its cost (195
hand-wrapped lines) and on the rule having no fixer — neither a reason
— while 8.7.0 had already held YAML to the same 80 columns through
`yml/max-len`, on the very argument comments share: Prettier never
wraps that prose. The rule has no comments-only mode, so `code` sits at
the largest safe integer and every code line stays Prettier's (the
split eslint-config-prettier's special-rule note describes). Two lines
cannot wrap and are exempt, both external constraints: a URL, and
vitest's `@vitest-environment-options` pragma, whose JSON the runner
reads from one line. A long `eslint-disable-next-line` description
wraps in block form, which ESLint reads across lines — only
`eslint-disable-line` must hold one, and `multiline-comment-style`
leaves directives alone. 224 comment lines over the eight repositories
(2026-11-20, at the shipped options: 172 doc-block lines, 30 directives,
22 line comments) are paid by the adoptions, this repository's one with
the release. Five refusals keep their verdict on a reason of
their own instead of a count: `unicorn/no-keyword-prefix` on what the
prefixes say (the platform's `className`, a state's `newSettings`), not
on its 87 sites; the `unicorn/consistent-boolean-name` residual on what
the names it would rewrite say (actions and worded predicates), not on
how many there are; and `max-lines`,
`vitest/require-hook` and `import-x/max-dependencies` in the 2026-09-27
list above.

8.11.0 (2026-11-21) reads eslint-plugin-jsdoc 65.5 and, on that
occasion, the whole plugin: its 78 rules and every option of each,
against the table and not the release's delta, each fixer tried on a
fixture before it was kept or withheld. The table holds 42 of them, the
ledger 23 (22 new rows, each on its reason: a JSDoc type brace the
family does not write, a rule another rule owns, a practice the house
holds the other way) and 13 run at the TSDoc preset's default. What
moved, by practice. PRESENCE is the publication's:
`jsdoc/require-jsdoc` asks a block of every export and public callable
member of a library (`library` passes `isPublished: true`) and nothing
of an app, whose doc blocks publish nothing; a block that exists is
held to the whole table wherever it stands (`contexts: ['any']` on the
description rules, the signature contexts on `require-param`,
`no-defaults` and `no-types`, so an abstract method, an overload and a
function-typed member are read too). A doc block has ONE shape
(`multiline-blocks`, `no-bad-blocks` on every multi-asterisk opener,
`tag-lines`, `check-line-alignment` over eleven tags), and the main
table turns `unicorn/single-line-block-comment-style` off: its fixer
and `@stylistic/multiline-comment-style`'s, chained by an unattended
`--fix`, demoted a published description to `//` lines. A fixer is kept
only where the error determines its correction (the section above):
five are withheld. Two practices the plugin has no rule for ride
`jsdoc/no-restricted-syntax` — a thrown class is named inside the
sentence, never as the tag's opener, which TypeScript reads as a type
and the hover shows broken; a documented generic names its type
parameters — and `match-name` refuses `root0`, the placeholder typedoc
would publish as a parameter's name. `unicorn/consistent-boolean-name`
enters for its reverse check alone (`prohibit`): a predicate prefix on
what is not a boolean. Measured with a pack over the seven consumers
(2026-11-21), 210 reports, none of them a reason for or against a rule:
`match-name` 94, `no-restricted-syntax` 49, `require-jsdoc` 47,
`match-description` 14, six on three other rules; melcloud-api 129,
api-core 47, heatzy-api 14, homey-kit 8, com.melcloud 8,
com.melcloud.extension 4, com.heatzy 0. The adoptions pay them in code
and by hand: a description is written, never stubbed. eslint 10.15 rode
along, behaviour only (`src/eslint/audited-versions.ts` has the detail).

8.12.0 reads @stylistic 6.0, typescript-eslint 8.73 and perfectionist
5.14, measured on 2026-11-21 with a pack of the bumped tree in clones
of the seven consumers, then a probe config for the one opt-in.
@stylistic 6 is a major for what the family does not configure: of its
four rules in the table none loses an option, two leave more comments
alone (`multiline-comment-style`: the `@ts-` directives,
`prettier-ignore`, the coverage pragmas, webpack's magic comments, the
triple-slash references; `spaced-comment`: a triple-slash reference
written without its space), zero sites. Its two new rules are the two
JSX idioms Prettier does not write and enter the main table as latent
guards, on the footing of `sort-jsx-props`: `jsx-shorthand-boolean`
and `jsx-shorthand-fragment`. `jsx-pascal-case`, the third `suggestion`
rule of that JSX half and never decided, takes a ledger row, owned by
`naming-convention`; every other JSX rule of the plugin is typed
`layout` by the plugin itself, the formatter's. typescript-eslint 8.73
is read and HELD, the pin staying at 8.72.2. For the experimental
TypeScript 7.1 backend of its project service, its parser declares an
optional peer on `@typescript/native` at `>=7.1.0-dev.20261009.1` — the
name under which the 6/7 layout installs the family's 7.0 compiler. The
peer is there and too old, and npm settles it with a compiler nobody
chose: resolving this package's manifest from nothing, npm 10.9.8 and
11.20.0 both nest the day's nightly (`7.1.0-dev.20261121.1`) beneath
`@typescript-eslint/utils`; on the lock npm 11 writes from the previous
one, npm 10's `npm ci` stops instead (`Missing:
@typescript/native@7.1.0-dev.20261121.1 from lock file`, the Node 22
leg of this release's first run). The hold is re-examined the day
`@typescript/native` is a 7.1 here, a version that range admits, and a
hand brings that day (Dependency doctrine, the aliases): the ledger's
suite carries a dated line that asks, fails once the compiler has moved
and fails too if the `ignore` of `.github/dependabot.yml`, which keeps
the releases in between away, goes first. Lifted on 2026-12-20 with
10.1.0 (below): the compiler is a 7.1, and the clauses, the dated line
and the two `ignore` entries went together.
The hold has a cost, weighed on 2026-11-23:
`@typescript-eslint/typescript-estree` 8.72.2 wants `minimatch`
`^10.2.2`, and every 10.x is under GHSA-g3hv-75wg-m249 (moderate, fixed
in 11.0.1), where 8.73.0 takes `^11.0.1`. It is a tolerated one
(Dependency doctrine): the scope is development in the seven consumers,
the patterns `minimatch` reads there are a repository's own globs, and
in the five repositories that install typedoc, 0.28.20, its latest,
wants `^10.2.5` all the same. It is what `npm audit` prints as eight
`moderate` lines at every install, one per package of the chain. In the
three apps the hold is the one thing that keeps the advisory there, and
their alerts say otherwise: dismissed on 2026-11-09, before 8.73.0
existed, they read that no latest release has left `^10`, and a
dismissed alert cannot be edited (the API answers 409). The next
dismissal says it.
Since 2026-12-01 every 10.x is under a second advisory,
GHSA-c859-jr93-m5j4 (moderate, fixed in 11.0.8 and in no 10.x), which
the same hold and the same typedoc range keep. It is about one function,
`minimatch.escape()`, and nothing that resolves to that copy calls it:
typescript-estree and eslint-plugin-import-x, with typedoc in the five
repositories that install it, call `minimatch()` and `new Minimatch()`
only (read in their installed code).
Holding the pin does not close the door: third-party plugins reach
`@typescript-eslint/utils` through a caret, so a lock written from
nothing takes 8.73 there, and its nightly, whatever this package pins —
`check-lock.sh` (Commands) is what says so. What 8.73 adds was measured
before the hold and waits with it:
`no-unsafe-class-instance-assignment`, which `strictTypeChecked` turns
on by itself: a value used where an instance of a class is expected
and that no constructor of that class made — the lookalike TypeScript's
structural typing lets through and an `instanceof` then refuses, which
the family's transports, errors and models all rely on. 17 sites, every
one in a test and every one a looseness worth naming (api-core 10, two
`it.each` tables of errors whose rows TypeScript reduces to one of
their classes; melcloud-api 5, `mock(model)` used on a REAL model as a
non-null assertion, where `defined` is the helper; one in each SDK's
kernel, a foreign transport handed to the client on purpose, for `cast`
to say). The 8.12.0 adoptions rewrite them ahead of the rule. A double
declared with its type (`mock<T>()`, `cast`) is not reported.
perfectionist 5.14 gives `sort-modules` the
`sortArrowFunctions` option, the one contested point, kept at its
default for what it does and not for its 434 reports. The rule sorts
each run of consecutive sortable statements and every other `const`
ends a run (read in its source), so a module is sorted in patches
whose borders are wherever a table or a constant happens to stand:
in melcloud-api's `home-energy.ts` the helpers of the series read and
of the chart grid come out pooled in one alphabet, then split by a
table further down — found neither by their place in the flow nor by
their name. A class body or an object has no such walls, which is why
the same alphabet works there. And its fixer moves a function out of
an `eslint-disable`/`eslint-enable` pair: under the unattended `--fix`
the pair is then deleted as unused and the function it protected is
rewritten by the rule it was protected from (reproduced on
melcloud-api's `resolved`; typecheck and the 1,298 tests still pass,
the lint ends on a `require-await` error). The release also closes
three holes of the Dependabot review of 2026-11-19 — the exact pins of
the audited packages and eslint's move (Pin doctrine), the scheduled
run (Sonar gate doctrine) — and the lib symbols the typedoc base no
longer linked (Dependencies nothing imports).

9.0.1 reads html-eslint 0.69 (2026-11-26), measured with a pack of the
bumped tree in clones of the three apps, the only consumers that lint
HTML. Nothing moves in the tables: the two installs expose the same 66
rules, schemas and five shared configs, and the release is fixes. Two
reach rules the block runs. `no-duplicate-id` judges the content of
each `<template>` as a tree of its own: an id repeated between a
template and the document, or between two templates, is no longer
reported, one repeated inside a template still is. And
`no-invalid-attr-value` stops refusing two valid values (html-standard
0.0.14), a duration on `<time datetime>` and an empty
`contenteditable`. The five pages lint clean before and after and hold
none of the three; on a probe page five reports fall, one is reworded
and none appears. The rest lands on rules the block turns off
(`indent`, `require-closing-tags`), on a ledgered refusal
(`no-extra-spacing-text`) or on a fixer no HTML file reaches
(`require-button-type` in a template literal). Its guard against
malformed attributes is partial: an attribute with no name
(`<div ="x">`) stopped the run in `no-obsolete-attrs` and now stops it
in `no-duplicate-attrs`, both recommended, so such a page fails the
lint either way, with its file and line. A table move and nothing
else: a patch.

9.2.0 reads eslint 10.16, import-x 4.19 and package-json 1.15
(2026-12-04), measured with a pack of the bumped tree in copies of the
seven consumers: each repository's own lint first, then a probe config
extending it for the candidates. One release changes what the family's
lint says. import-x 4.19 lists a repository's files itself, where
ESLint 10 had removed the API `no-unused-modules` listed them with, and
the entry the main table had kept at `error` for that day reports
again: 743 times over the eight repositories. The rule holds every file
to two premises, that a module exports and that another module of the
repository imports what it exports. 720 of the reports are on files
neither premise holds for, because something other than a module loads
them by their path: a tool its root config, the test runner a test
file, the compiler a compile-time guard or an ambient declaration, node
a script, a consumer what a library publishes, the SDK loader an app's
entry files. Those files are NAMED, and every other file is held to
both premises, a test helper as much as a source module: the family's
conventions in one pattern (`loadedByPathGlob`), a library's published
modules read off its manifest's `exports` map (`./dist/<module>.js` is
`src/<module>.ts`, so the map stays the one statement of what is
published), an app's `defaultExportFiles`, and what a repository adds
through `entryPointFiles`, an option both presets gain (the setup file
com.melcloud points vitest at, the two stand-in servers this
repository's script suites spawn). The 23 reports left are exports no
module imports, two here and 21 over melcloud-api and the three apps,
removed by this release and its adoptions.
Three facts of the rule shape that entry, read in its source and
measured. It resolves its patterns against the node process cwd, which
no option moves, ESLint's `cwd` included: a lint run starts at the
repository root, as `npm run lint` does, and the presets suite, which
lints fixtures of other trees from this one, turns the rule off in that
harness for this reason alone. It stops the run on a pattern that
matches no file (`No files matching the pattern "scripts/**" were
found.`, five consumers out of seven on the first probe): the
conventions are therefore the alternatives of ONE brace group, found as
soon as one of them is, and a file named in `defaultExportFiles` or
`entryPointFiles` has to exist. And its own reading of a manifest knows
`main`, `bin` and `browser`, not `exports`, which is why the presets
read the map. `tests/fixtures/unused-modules` is a project of its own,
linted from its root by a process of its own, without a `scripts`
directory: the one run that shows the split.
The same release brings `no-self-package-import`, adopted in the shared
table (a package that imports itself by name is served what its
`exports` map names, the built copy, a second instance beside the
source and a stale one until the next build), and `considerReexports`
on `no-duplicates`, taken; zero sites each. `includeTypes` stays off
twice, reasoned at each rule site: on `no-cycle`, 118 type-only cycles
over four consumers (melcloud-api 84), none of them the hazard the rule
exists for, a binding read before its module has run; on
`no-unresolved`, a type-only specifier being the compiler's to resolve.
`transitiveDependencies` of `no-extraneous-dependencies` is not taken,
a module importing what its own manifest declares; the other new
options sit on rules no table configures, which is no verdict: 9.3.0
settles it, below.
package-json 1.15 brings `no-nonportable-scripts`, adopted in the
shared table with `platforms` set to the two places the family's
scripts run, macOS at the desk and Ubuntu in the workflows: zero sites
there, where a probe manifest still reports `sed -i`, `open` and
`[[ … ]]`. At its default, Windows included, it reports the `rm -rf` of
the five libraries' `build`, for a platform no gate of the family runs
on. eslint 10.16 is suggestions and behaviour, yml 3.10.1 a fix to a
rule the YAML block leaves to Prettier; zero new sites.
jsdoc is read to 65.7 and HELD at 65.5.6, the second pin of the hold
8.12.0 placed: from 65.5.7 the plugin depends on
`@typescript-eslint/utils` at `^8.74.0`, which 8.72.2 does not satisfy,
so npm nests a second typescript-eslint beneath it, and with it the
parser that hold keeps out. On the lock npm 11 writes, npm 10's
`npm ci` stops (`Missing: @typescript/native@7.1.0-dev.20261202.1 from
lock file`). The ledger's suite holds it by the tree, one copy of
`@typescript-eslint/typescript-estree` whoever the dependent, since a
patch is what the ledger's `major.minor` does not see, and
`.github/dependabot.yml` ignores the releases in between; both go the
day the first hold lifts. What waits behind it is read and not
measured: an opt-in `fixExamples` on a processor the presets do not
run, a `publicOnly` on `require-throws`, and fixes. An option on both
presets and two rules that can report: a minor.

9.3.0 (the same day) corrects two verdicts of 9.2.0 against a rule this
section already states: a site count, many or none, decides no rule.
`no-nonportable-scripts` had been adopted with `platforms` narrowed to
macOS and Linux, which is where its five reports were not. The reason
written beside it, that nobody builds on Windows, is the absence of a
need and not a practice, and the libraries are published packages whose
`prepare` runs `build`. The rule now runs at its default, the three
platforms npm runs a script on, and the `build` of the five libraries
purges `dist` through Node
(`node -e "fs.rmSync('dist', { force: true, recursive: true })"`), the
dependency-free form the rule's own library reads as portable
everywhere, as it reads every other script of the eight manifests. What
was NOT run is that script on a Windows machine. An option on that rule
answers a platform a package does not support (the manifest's `os`
field says it, and the rule reads it for install scripts), never a
report.
The new options of two rules no table runs had been set aside in one
clause, which judged nothing. Judged on what each rule holds, both
refusals stand and are ledger rows: `consistent-type-specifier-style`
is owned, its new mode reporting exactly the sites
`@typescript-eslint/no-import-type-side-effects` reports (each of its
three modes run beside the owner) and the rule reading no re-export;
`no-relative-parent-imports` is out of the family's domain, whose
modules are layers and not a tree, and no repository declares a `#`
subpath import. Two rule-site comments now give their reason without
the count that stood beside it (`no-cycle`'s `includeTypes`: Biome's
and oxlint's cycle rules leave type-only imports out by default too),
and `no-unresolved`'s names the error the compiler raises for a
type-only import in another letter case, TS1149, measured under
TypeScript 7.0 and 6.0 in a project whose files are roots. A rule that
reports in the four other libraries until their `build` moves: a
minor.

10.0.0 (2026-12-04) reads no release: it re-reads every verdict of the
tables against the criterion, where each reading until then had read a
release's delta. The 537 entries of the three tables, the 76 rows of
the ledger and this section, each reason read with its numbers struck
out. Most stand: the count sits beside a reason that holds without it.
Five did not.
`unicorn/no-break-in-nested-loop` had taken `checkContinue` on
2026-09-22 at zero sites. The option re-arms the contradiction unicorn
76 added it to end (its issue 3705): `prefer-continue` asks for an
early guard in a loop and its fixer writes one, the option reports that
guard in a nested loop, with no fix, and `no-labels` refuses the label
the rule accepts. An unattended `--fix` produced an error whose one way
out was extracting the loop (reproduced under the family's own config).
The rule is back at its default, a nested `break` still reported, and
the presets suite runs the three rules over the fixer's output.
`prefer-combined-guards` keeps its two options, on a reason now:
guards that leave the same way are one guard whatever the shape of
their conditions, and bodies repeated before the same exit are one
branch written twice. What the fixer merges lints clean under the
table, measured the same day, where the nested `continue` did not.
The four caps gave "measured codebase ceiling" for a reason, which is
the code shaping the rule. Their values stand on the bounds they
coincide with: `complexity` 10 is McCabe's and the default of Sonar's
S1541, `max-depth` 3 the default of S134 (the family's Sonar profile
activates neither, read through its API, so ESLint is each bound's one
holder), and `max-nested-callbacks` and `vitest/max-nested-describe`
hold the same three levels for callbacks and suites.
`css/selector-complexity` held seven maxima fitted to com.melcloud's
stylesheet, one of them "a measured absence". It keeps one bound, three
compounds, which Sass Guidelines' and Primer's stylelint configs both
publish, and loses the six fitted counts. Their other shared bound, no
id selector, was left to the owner, since taking it rewrites selectors
in three shipped apps; 10.2.0 takes it, below.
And the app preset's `untypedDoubleTestFiles` is gone with the block it
installed, which turned four `any` rules off in the device and app
suites "for doubles of untyped SDK surfaces". With the rules back on,
com.melcloud held 134 reports and com.heatzy 12, none of them such a
double: five suites typed the device under test `any` to read its
protected members, and fifteen vitest matchers sat in a property
position. The two apps typed their suites first, through an exposing
subclass, the pattern their base-device suites already followed, and
`as unknown` on a matcher. Typed, the suites showed what the exemption
had hidden: nineteen optional chains on tables that are total records,
and four tables whose rows were typed `string`. An exemption states an
external constraint; this one had come to state a habit.
One verdict of this section still rested on a count,
eslint-plugin-promise's `no-multiple-resolved`, and was left to the
owner too: 10.2.0 settles it, below. An option removed from a preset: a
major.

10.1.0 (2026-12-20) reads the releases since 10.0.0 and lifts the hold.
TypeScript 7.1.2 (2026-12-17) is the compiler installed as
`@typescript/native`, the manifests on `^7.1.2`; it typechecks and
builds the seven consumers as 7.0.2 did, their `.js`, `.mjs` and
`.d.ts` byte for byte, only the source maps and the apps' `files.d.mts`
differing (measured 2026-12-20). It ships the programmatic API the 6/7
layout was waiting for (`typescript/sync`, `/async`), but every
typescript-eslint 8.76 package still declares `typescript <6.1.0` and
typedoc 0.28.20 `6.0.x`: the TypeScript 6 alias stays, for them. With a
7.1 compiler, typescript-eslint 8.76 and jsdoc 65.9 install with one
parser and one compiler, and the hold goes whole: its three clauses,
the dated line, the single-parser clause and the two `ignore` entries.
typescript-eslint 8.73 to 8.76: `no-unsafe-class-instance-assignment`
arrives through `strictTypeChecked`, the sites 8.12.0 rewrote ahead of
it keeping it silent; `strict-boolean-expressions`' `allowEnum` stays at
its default, the strict side; `adjacent-overload-signatures` takes
`ignoreAccessors`, a getter and its setter being no overloads: a split
pair stays an error, reported once by `grouped-accessor-pairs`, the rule
that owns their adjacency, where it was reported twice.
jsdoc 65.5.7 to 65.9: `require-throws`' `publicOnly` stays off, a
written block held whole; `@defaultValue`, which the plugin's TypeScript
table admits since 65.8.6, keeps its rename to `@default`, the spelling
`no-defaults` reads. `flat/recommended-tsdoc` prefers TSDoc's
`@typeParam` since 65.9, where it renamed it to `@template` before. The
family keeps `@template` (`tagNamePreference`), the one spelling every
reader understands: TypeScript's language service shows a `@template`
description on the type parameter's hover and ignores a `@typeParam`
(measured on 6.0.3), `match-description` takes the name off a
`@template` alone before testing the description, and
`require-template-description` reads `tag=template` alone.
unicorn 81 adds seven rules. Four run through `recommended`
(`no-magic-escape-sequences`, `prefer-map-get`,
`prefer-named-character-references`, `prefer-string-coercion`), the
named references on HTML, Markdown and JSON too, refused on CSS in the
ledger, where a character reference is no reference;
`no-adjacent-block-comments` is a live `off` on TS/JS, where its merged
block is rewritten again by `multiline-comment-style` into a padded
`//` group, and runs on CSS; `no-caught-error-message-rewrite` is
adopted from opt-in; and `no-two-element-array-literal-loop` is
refused in the ledger, its own documentation admitting the intended
two-item loop it cannot tell apart. `no-null` reports the `null` type
and stays off; `filename-case` exempts GitHub's issue templates itself,
which retires the YAML block's `directoryRoots`.
The owner's word of the day (2026-12-20) settles the options: they are
judged as the rules are, and of two settings that each hold a practice,
the stricter is taken. Hence `checkConditionalPushSpreads` on
`no-useless-spread`, `enforceMetaOrder` on `head-order`, `checkStrings`
on the named references (a numeric reference in a string is markup, on
TS, YAML and JSON), and `no-missing-local-resource` on HTML now that
`ignore` exists, exempting `settings/index.js` and
`widgets/*/public/index.js`, the bundle the build writes, and checking
every other reference of a page, case included, where the ledger
refused the rule before. `checkNamePlacement` stays off: its prototype
`name` drops the literal type TypeScript checks for the form MDN and
current libraries write. eslint-config-prettier 10.2 turns the vitest
padding rules off as formatting-only; the test block keeps
`vitest/padding-around-all` after it, Prettier never writing a blank
line.
The independent review before the release (two reviewers, read-only)
reversed a draft that had taken `@typeParam`, found the JSON and CSS
verdicts missing and the bundle exemption too wide, and asked for the
cooldown, which the owner first held for the whole reading, then lifted
the same day for the releases that deliver rules (Dependency doctrine):
TypeScript 7.1.2, typescript-eslint 8.76.0 and eslint-plugin-jsdoc
65.9.0 come with this release, every other version it moves to seven
days old at least.
eslint-plugin-package-json 2.0 (2.0.0-beta.4, read the same day) moves
no verdict: the three rules its presets gain are already at `error`
here and the two it moves already off, and it lints the eight manifests
as 1.15 does under this table, `@eslint/json` brought by its own
presets. It is adopted at 2.0.0, not at a beta; its engines then raise
this package's Node 26 floor to 26.13.0.
New rules at `error` and no option removed: a minor.

10.2.0 (2026-12-22) reads no release: the owner settled the two verdicts
10.0.0 had left to him.
`css/selector-complexity` takes the second bound the two published
guides share, no id in a selector (`maxIds: 0`), on his word that of two
settings that each hold a practice the stricter is taken. An id
outweighs every class a rule can list, so a rule written on one is
overridden by another id alone, or by the `!important` that
`css/no-important` refuses. The class is the stylesheet's hook, and the
`id` stays in the page for what needs one: the script, a label, a
fragment. What had kept the bound out, a page being one document its app
owns, says that the harm is small there and nothing for the id. Nineteen
selectors move to classes in the adoptions (com.melcloud 15, com.heatzy
3, com.melcloud.extension 1), and not word for word: Homey injects a
sheet whose rules weigh (0,1,1), which one class loses to, so each
selector chains the Homey class its element or its container carries.
Compared in WebKit, every computed value of the five pages is the same
before and after, a hostile (0,1,1) rule on every element included; the
one-class spelling loses 130.
eslint-plugin-promise stays out, against his first answer, which rested
on this file's claim that nothing owned `no-multiple-resolved`. The
claim was wrong the day it was written: unicorn ships
`no-multiple-promise-resolver-calls` since 72 (2026-07-14), in the
recommended set both presets extend. Over 37 shapes of executor it
reports the 19 the plugin's rule reports and two more, a resolver called
in a loop; both stay silent on the ten correct ones, and both miss the
same six (an alias, a named executor, `Promise.withResolvers()`,
`globalThis.Promise`, `.call`, a callback started once the promise is
settled). A second plugin would report the same line twice. The suite
pins the owner, its severity and a real run, and the recipe below gains
the step that was missing.
A bound that can report: a minor.

The device floor moves to Node 26 (prepared 2026-12-23, ahead of the
firmware). Homey 13.7.1 runs apps on Node 26: 26.15.1 read in an app on
its release candidate (2026-12-22), where Athom's documentation had
every platform on Node 22 since 12.9.0. `DEVICE_NODE_FLOOR` is 26 and
the ledger's suite does what it was built for: the five `floor`
refusals go red, and each rule is judged on the practice it holds, as
any other. All five are adopted in the shared table.
`prefer-error-is-error`: `Error.isError()` reads the brand an error
carries, where `instanceof` asks which realm's constructor built it and
says no to an error from another one, a `vm` context or a test
environment's. `prefer-regexp-escape`: the platform's own escaping of a
string meant as a literal pattern, where a hand-written character class
is a list somebody keeps complete. `prefer-iterator-concat`: sources
walked in turn, where a spread builds an array to iterate it once.
`prefer-uint8array-base64` and `prefer-uint8array-hex`: the standard's
codecs, with no `Buffer`, which Node alone has, and no round trip
through a binary string; `checkBufferDecoding` stays at its default,
the strict side.
The webview floor takes none of the five: browser-compat-data 8.1.14
(read 2026-12-23) dates `RegExp.escape` and the `Uint8Array` codecs to
Safari 18.2, `Iterator.concat` to 26.4 and `Error.isError` to no
release, and es-x's edition table refuses each in a floor file. So
`webviewFloorBlock` turns the five off, live offs, and the suite runs
both sides: an `instanceof Error` reported one directory outside the
floor and left alone inside it, where `Error.isError()` is es-x's to
report.
Measured the same day, each rule at `error` over the files each
repository lints, then each report placed by the config its file
resolves to: 20 on Node files (melcloud-mcp 8, melcloud-api 6,
homey-kit 3, api-core 2, heatzy-api 1; none in the three apps, none
here) and 3 in floor files, which stay as they are (homey-kit's
`getErrorMessage` and its webview boot, com.melcloud's settings page).
12 are an `instanceof Error`, which the fixer rewrites; the 8 others
are written by hand in the adoptions, a `toString('base64url')` on a
`Buffer` and a spread of two iterables.
The reusable CI's default coverage leg moves with the floor, 22 to 26
(CI matrix doctrine), which renames a required check in every caller
that takes the default: a major.

Maintenance is a gate — an unmaintained plugin is refused regardless of
coverage — and the claim is scoped to what was measured: the three
long-standing refusals (n, promise, security) are active under
eslint-community, and so are two of the three admitted in 7.0.0 (es-x,
eslint-comments), the third (regexp) under its author beside them.
`eslint-cssicorn` (7.1.0) is a first release — 0.1.0, 2026-10-03 — by
the unicorn author, who moved these exact rules there, so the family
already trusts the maintenance it relies on for unicorn; the risk is
0.x churn, which the audit ledger bounds. The
2026-09-27 refusals further down fell on their merits before the gate
was reached, so their maintenance was not measured.

- **eslint-plugin-n — REFUSED, owned by the CI matrix and real
  coverage.** The fleet measurement put every device on the same Node
  class the CI matrix already tests (the default coverage leg, which
  the suite holds to `DEVICE_NODE_FLOOR`), and the
  100 % real-coverage bar makes every shipped line EXECUTE under that
  Node in CI — a dynamic, exhaustive check the plugin's static
  approximation cannot beat; what it would add reduces to earlier
  editor feedback. Adopted once (1.5.0, stillborn: zero consumers ever
  pinned it) and reverted in 1.6.0. The first of its two named gaps —
  a CI leg floating to the newest 22.x while devices sit on a specific
  minor — is closed by the `node-versions` input (1.8.0): the CI change
  the verdict called for, available to every caller that pins its fleet
  minor. The second closes as the real-coverage campaign reaches all
  three apps. Re-adopt if the fleet's Node ever drops below the tested
  matrix, or if the coverage bar recedes.
- **eslint-plugin-promise — REFUSED, owned.** Measured 2026-12-22, one
  faulty sample per rule linted under the library preset, reading which
  rules of the family report it. The rules about chains are
  `unicorn/prefer-await`'s, since the family writes none
  (`always-return`, `prefer-await-to-then`, `prefer-catch`,
  `no-nesting`, `no-callback-in-promise`, `no-promise-in-callback`);
  `catch-or-return` is `@typescript-eslint/no-floating-promises`',
  `no-return-wrap` `unicorn/no-useless-promise-resolve-reject`'s,
  `no-return-in-finally` `@typescript-eslint/strict-void-return`'s, and
  `no-multiple-resolved` `unicorn/no-multiple-promise-resolver-calls`'
  (the 10.2.0 entry above). The compiler refuses what `no-new-statics`,
  `spec-only` and `valid-params` report (TS7009, TS2339, TS2554). Four
  have no owner and hold no practice of the family: `avoid-new` and
  `no-native` refuse the platform's own constructor, `param-names`
  spells the resolvers, and `prefer-await-to-callbacks` refuses the
  callbacks Homey's settings API is made of.
- **eslint-plugin-security — REFUSED, owned and noisy.** Taint-style
  analysis is owned by CodeQL and SonarCloud, flow-aware where this
  plugin is syntactic. Sonar and CodeQL default setup run on all eight
  repos (`api-core`, the last gap, configured 2026-09-17 with the
  siblings' exact settings). Only `ci / Sonar`
  is a required context — CodeQL reports without blocking, and making
  it block is its own decision, not something this entry assumes. Its
  unique remainder is the noise set (`detect-object-injection` flags
  every computed access; `detect-non-literal-regexp` would condemn the
  route-guard kernels, `detect-non-literal-fs-filename` the manifest
  reader). Re-evaluate only if the CodeQL/Sonar gates ever drop.
- **eslint-plugin-es-x — ADOPTED 7.0.0, narrowed to the webview floor
  block.** Its `flat/restrict-to-es2023` table replaces the hand
  selectors that named three features and missed a fourth
  (`Promise.withResolvers`, Safari 17.4, was named in the block's own
  docstring and banned nowhere). The edition preset alone is the wrong
  SHAPE for this floor, which is an ENGINE: the table places above
  es2023 five features the iOS 16.4 WebKit ships (four in es2024,
  `Array.fromAsync` in es2026), so five rules are LIVE offs
  at the block with browser-compat-data 6.1.5 as the reason
  (`no-string-prototype-iswellformed`, `-towellformed`,
  `no-atomics-waitasync`, `no-array-fromasync`,
  `no-resizable-and-growable-arraybuffers`; `ArrayBuffer#transfer`,
  17.4, stays banned by its own rule), `no-regexp-v-flag` is off as the
  twin of `require-unicode-regexp` at `u`, and the one Web API the
  floor excludes — `AbortSignal.any`, 17.4 — is banned by hand, since
  es-x is ES-only. Applied to the floor files alone, never
  family-wide: nothing else in the family runs below the device floor.
  Its cost
  is the install floor: es-x requires `^22.23.0 || ^24.18.0 || >=26.4.0`,
  which moved `.nvmrc` and `engines` (the boundary above).
- **eslint-plugin-regexp — ADOPTED 7.0.0, narrowed.** `flat/recommended`
  in both main blocks before `prettier`, its six `warn` rules raised to
  `error` (zero-warning policy, now mechanical: a presets test resolves
  every representative file and fails on any rule at `warn`),
  `no-useless-escape` off as owned by the core rule (double report
  measured), four more at `error` (`no-super-linear-move`,
  `prefer-result-array-groups` for `noUncheckedIndexedAccess`,
  `prefer-named-replacement`, `prefer-named-backreference`), and four
  refused as owned (`prefer-regexp-exec`, `prefer-regexp-test`,
  `require-unicode-regexp`, `prefer-named-capture-group`). Its unique
  value here is coverage no other tool has: its `no-invalid-regexp`
  caught 10/10 invalid LITERALS that TypeScript and the parser accept
  (measured 2026-09-27), which is why the three core rules the preset
  turns off for its own are accepted. Zero findings on the family's 103
  literals; the family's `prefer-regex-literals` options survive the
  preset's bare `'error'` because the table applies after `extends`
  (pinned by a test).
- **@eslint-community/eslint-plugin-eslint-comments — ADOPTED 7.0.0,
  narrowed.** `recommended` (from the `/configs` subpath) in both main
  blocks, then `require-description` at `error` with the default
  `ignore: []` — an `eslint-enable` needs a description too; of the
  family's 48 directives (eight repositories, 2026-09-28), the eight
  undescribed enables got theirs with the adoptions — and
  `no-restricted-disable` on
  `@typescript-eslint/naming-convention`, the naming doctrine
  mechanised (anything of our own naming gets renamed, not excused).
  The floor block restricts more since 10.3.0: in a floor file a
  directive that names one of the floor's own rules (`es-x/*`,
  `import-x/no-nodejs-modules`, `no-restricted-properties`,
  `require-unicode-regexp`) is itself the report. A directive
  suppresses the report it names, so the feature would ship to the
  iOS 16.4 WebKit with nothing left to say so, and "never add a
  disable" was held there by review alone (found by an independent
  reading of the libraries' floor suites, 2026-12-23). The block
  restates the naming entry (`restrictedDisables`): a block's options
  replace the main block's, they do not add to them, and a floor file
  would otherwise have lost it. Not one directive of the family named
  a floor rule that day, so the adoptions change no code. Three limits,
  each measured by the reading before the release. The guard follows
  the floor's own globs: the wider `u` pin two libraries hold over all
  of `src` is not behind it, their modules off the floor being held out
  of a page by their closure suites. A consumer block that set
  `no-restricted-disable` after the floor block would replace the list
  for the files it matches. And a directive that names the guard itself
  beside the rule suppresses both: no lint closes that, the guard's
  name in a comment is review's to refuse.
  `no-use` joined with it, in the main table: the restriction reads
  DIRECTIVES, and an `/* eslint rule: "off" */` comment is none. It
  configures the rule from inside the file, and measured that day it
  switched a floor rule off in a floor file, and the naming rule in
  any file, with no report at all: the naming entry had been open that
  way since 7.0.0. The four directive forms (`eslint-disable`, its two
  line forms, `eslint-enable`) are the only comments ESLint obeys
  here; `global`, `exported` and `eslint-env` are refused with the
  fifth, which typed ESM sources have no use for. No such comment in
  the family (2026-12-23).
  Two LIVE offs: `no-unlimited-disable` is owned by
  `unicorn/no-abusive-eslint-disable` (both fire on the three directive
  forms, measured), `no-unused-enable` by
  `linterOptions.reportUnusedDisableDirectives: 'error'`.
- **eslint-plugin-compat — REFUSED, blind to the breach.** Its API
  table holds no `AbortSignal` static, so the one Web API the floor
  actually excludes is exactly what it cannot see; the floor's
  detection is es-x plus the hand entry above.
- **eslint-plugin-de-morgan — REFUSED, style.** The one non-trivial
  rewrite it proposes in the family reads worse than the original.
- **eslint-plugin-node-dependencies — REFUSED, unsound offline.**
  `compat-engines` reads the registry at lint time and passes green
  when it cannot, and its local resolver is defeated by `exports` maps.
- **eslint-plugin-sonarjs — REFUSED, owned.** SonarCloud runs the same
  implementations on every pull request; a second TypeScript copy of
  the same verdicts.
- **eslint-plugin-no-unsanitized — REFUSED, owned** by
  `unicorn/no-unsafe-dom-html`.
- **eslint-plugin-erasable-syntax-only — REFUSED, owned** by the
  tsconfig flag of the same name, which both bases set.
- **Refused on 2026-09-27, one line each:** `depend` (a package
  blocklist is dependency policy, owned by `dependency-review.yml` and
  Dependabot); `math` (owned by `no-bitwise`,
  `prefer-exponentiation-operator` and unicorn's `prefer-math-*`
  rules); `jsonc` (owned by `@eslint/json` and Prettier); `tsdoc` (the
  jsdoc plugin already runs in its `flat/recommended-tsdoc-error`
  mode, a second parser of the same comments); `boundaries` (a
  per-repo element map for packages that have one layer;
  `import-x/no-cycle` and `no-restricted-imports` cover what exists);
  `array-func` (owned by unicorn's array rules); `no-only-tests` (owned
  by `vitest/no-focused-tests`); `github-action` (workflows are read
  by zizmor and the `yml/` table already); `i18n-json` (the apps'
  `locales/*.json` are the Homey CLI's to validate, and the JSON block
  ignores them by design); `total-functions` (owned by
  `noUncheckedIndexedAccess`, `strict-boolean-expressions`,
  `switch-exhaustiveness-check` and `no-unsafe-type-assertion`);
  `functional` (immutability by decree fights the class-based SDK
  design; `prefer-readonly` and `no-param-reassign` own the wanted
  half).

### Measuring a candidate before adopting it

A count is not a verdict (the criterion this file opens with), and a
verdict nobody measured is a guess. What a new rule DOES to the
family's code is read off the corpus first, finding by finding, and
the verdict is made on what that reading shows of the practice, never
on how many findings there are — `unicorn/prefer-ternary` was
bounded to `only-single-line` because its 54 findings at `always`
turned out to include guard clauses whose fixer would have flattened
them, not because 54 is a large number.

The probe is ESLint's own `--rule`, which layers one rule over a
repo's real config, so the measurement runs against the very
resolution the consumer runs — over the files that config covers,
read off the repo's own run (the apps have no `src`, and a root
target dies, see below):

```sh title="probe one rule over the files a repo's own lint covers"
npm run -s lint -- -f json | python3 -c 'import sys,json;print(" ".join(f["filePath"] for f in json.load(sys.stdin) if f["filePath"].endswith((".ts",".mts"))))' > /tmp/probe-files
node --max-old-space-size=8192 ./node_modules/eslint/bin/eslint.js $(cat /tmp/probe-files) \
  --rule '{"<plugin>/<rule>":["error","<option>"]}' -f json \
  | python3 -c 'import sys,json;d=json.load(sys.stdin);print(sum(len(f["messages"]) for f in d))'
```

It reaches only plugins the config ALREADY loads (measured 2026-09-18:
an unloaded one dies with "could not find plugin"), so a whole-plugin
triage needs its own probe config declaring the plugin instead. Run it
across the eight repos and read every finding of the widest option. An
option is then taken only where it is the practice itself, never
because it clears the findings of the day — and the measurement is
recorded with its date at the rule site, beside the reason, so the
next reader re-runs it rather than trusting the number.

Two more limits, measured 2026-09-22 on the unicorn 76 reading. Give
the run FILES, never the repository root: `.`, `**/*.ts` and
`**/*.{yml,yaml}` all died with "could not find plugin" before linting
anything (the plugin lives in a `files`-scoped block, and the rule
object `--rule` adds has no `files`), while `src`, `src/**/*.ts` and
explicit paths ran — the file list a previous `-f json` run reported
is the exact scope. And in a consumer, the version under test is NOT
the one at the top of `node_modules`: when the preset's range does not
admit it (`^75` against 76, `^0.65` against 0.66.1),
`npm install --no-save` keeps the old copy nested under
`node_modules/@olivierzal/configs/node_modules/` and the preset loads
THAT — a first pass measured seven consumers against the wrong
unicorn. Prune the nested copy and prove the resolution from the
preset's directory before trusting a number; a rule's schema accepting
the new option is the cheapest proof.

An ownership claim is measured as well, in both directions. Write the
fault the candidate reports, lint it under the family's own config, and
read which rules already report it: "nothing owns this" is a statement
about the 1,932 rules the two presets load (2026-12-22), a list nobody
holds in mind. This file said it of `no-multiple-resolved` from
2026-08-10 to 2026-12-22, while the recommended set of unicorn ran the
same check in every consumer, and the owner was asked to rule on it.

Three more, measured 2026-09-27 on the 7.0.0 audit. (a) ESLint accepts
`'off'` for a rule name that does not exist — `rules: { 'no-such-rule':
'off' }` lints without a word — so a refusal written as an `off` on a
rule no preset enables is never validated and rots in silence; that is
why refusals are data (`src/eslint/refused-rules.ts`) proven by a test.
(b) With `-c <file>` ESLint's base path is the CWD: a file outside it is
silently ignored, even with `basePath` set, so a probe config must run
from the tree it measures. (c) A type-aware probe over ONE tsconfig
costs about two seconds and well under 4 GB — the 8 GB figure the lint
scripts reserve is the full `projectService` run over every project —
so a perimeter probe may run typed, and the type-aware rules (es-x's
iterator helpers, `no-unsafe-*`) measure honestly.

Deliberately NOT a script. A routine that reports "n new rules
available" answers the cheap half of the question (which release notes
moved) and leaves the expensive half (is this rule right HERE)
untouched, while the `audited-versions` ledger already fails CI on the
cheap half. Building one was proposed and refused on 2026-09-18 as
overengineering; this recipe is what it would have wrapped.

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

## Consumers & adoption

Exact pins only (family doctrine): a release lands through one
adoption PR per consumer, which proves iso-behavior with
`eslint --print-config` diffs before/after on representative files.
Reusable-workflow callers pin a commit SHA with the release tag as its
version comment — never `@main`, and never a bare tag, which zizmor's
`unpinned-uses` flags. A DRY adoption installs the pack by `file:`,
which reads the tarball's manifest; the real re-pin reads the packument,
and the two differ by exactly the fields GitHub Packages strips (see
"Dependencies nothing imports"). What a release installs is therefore
verified through the registry once published, never inferred from the
pack — the pack proves the code, the packument proves the install. A release that CHANGES policy (a naming
tightening, a new floor) is the opposite: every diff is a deliberate,
per-repo-classified change — a Dependabot bump that crosses such a
release is left red for a human to classify, never auto-fixed.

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

The block is also where the two floors meet. The shared table runs five
unicorn rules for the device's Node, each writing an API this engine
lacks (`prefer-error-is-error`, `prefer-iterator-concat`,
`prefer-regexp-escape`, `prefer-uint8array-base64`,
`prefer-uint8array-hex`: the device-floor entry of Plugin triage), and
the edition table refuses what their fixers write. They are LIVE offs
here, so a module a webview bundle can reach keeps its `instanceof
Error`, which is why a library names its floor files with care: a
shared module left out of them would be rewritten for Node and break in
the page. Each app holds its end of that since 2026-12-23: its floor
suite names the library modules its page bundles emit (esbuild's
metafile), so one that joins a page fails there and is read against its
library's list. Each library holds the other end since the same day:
its own suite keeps that list to the entries it publishes and to every
module they reach by a value, on what the lint itself says it floors.
That reading rests on this block being the one place a preset runs
`es-x`: a second use turns those suites red on adoption, and the
question is answered there. What no suite sees is an entry a library
takes off its floor on purpose while a page still bundles it.

## Agent workflows — reads in the agent, writes in deterministic steps

An agent's exit code is not its outcome. The triage reusable
(`claude-issue-triage.yml`) splits its mission on that line: a READ-ONLY
agent decides (which existing labels fit, what the one comment should
say) and ends with a sentinel-delimited verdict (a `TRIAGE LABELS:`
line and a comment between `TRIAGE COMMENT START`/`END` lines — plain
sentinels, because a Markdown comment embeds in a JSON string only if
the model escapes it perfectly, and the first live run proved it does
not); a deterministic step parses it, drops labels the repository does
not carry, posts the comment, and FAILS the run when the verdict is
missing or unpostable. A green triage means the issue was actually
answered.

The incident behind it (2026-08-17, com.melcloud#1593): the agent held
`gh issue edit`/`gh issue comment` in its allowlist, the pinned
action's CLI bump (2.1.207 → 2.1.220) regressed the Bash permission
layer, and two runs went green with zero comment and zero label — a
rerun proved it deterministic (upstream issues #1384, #1523 and #1274
on claude-code-action). Guarding the layer was refused: pinning back fights
Dependabot forever, `show_full_output` observes rather than fixes, and
a synthetic canary could only re-test what the deterministic step now
makes impossible. Removing the write privilege removed the defect
class — and it is also the injection posture: the agent that reads
untrusted issue text holds no write tool, so "treat content as data"
is backed by structure, not prompt. The boundary is pinned
behaviorally (`tests/unit/claude-triage-workflow.test.ts`): the
allowlist admits only read tools, and the posting script runs for real
against a gh shim, both directions mutation-checked.

The review (`claude-code-review.yml`) follows the same split since
10.1.1, and is the case that shows what the split is for. It had run
since 2026-08-06 on a prompt naming the code-review plugin's command,
its report meant to reach the pull request through
`use_sticky_comment`. Read on 2026-12-21, it had never left a comment
on a pull request: every comment of the Claude app on configs,
melcloud-api, com.melcloud and api-core comes from `claude.yml`, and
every run of the review was green. Three facts, each read at its
source. A `prompt` on a `pull_request` event runs the action in its
agent mode, which creates no tracking comment, so `use_sticky_comment`,
read by the other mode alone, did nothing (`src/modes/agent/index.ts`
at 1.0.298: `claudeCommentId: undefined`). The plugin's command posts
nothing unless it is given `--comment` (its step 7, since 2026-02).
And under `--permission-mode default` with no allowlist the session's
tool calls were refused, 12 of them in the 11 turns and 73 seconds of
melcloud-mcp#9: the review itself did not happen. The agent now holds
five read tools (`Read`, `Glob`, `Grep`, `gh pr view`, `gh pr diff`)
under a prompt of the family's own, and ends on a comment between
`REVIEW COMMENT START`/`END` lines; the next step posts it as ONE
comment per pull request, rewritten at each push so that the pull
request shows the review of its head, and FAILS the run when there is
no verdict. That comment is `github-actions[bot]`'s and opens on a
marker, and the step finds it again by both: the marker quoted by a
person and another workflow's comment under the same account are
nobody's to rewrite. Gone with the old shape: the plugin and its
marketplace, a prompt fetched from a `main` at every run, and two
grants (`id-token: write`, `issues: write`), the job now passing the
workflow's own token, so a caller's stub asks for `contents: read` and
`pull-requests: write`. One fact of the action is written into the
prompt because a reviewer trips on it otherwise: on a pull request the
action puts `CLAUDE.md`, `.claude` and `.mcp.json` back to the base
branch's version before the session, the pull request's own under
`.claude-pr/` (`restore-config.ts`). Pinned like the triage
(`tests/unit/claude-review-workflow.test.ts`, the harness the two
suites share in `tests/agent-workflow.ts`): ten mutants of the review
and three of the triage, each killed (2026-12-21). Its first real run
was the pull request that brought it (configs#211, the same day): 7
turns and 38 seconds, one tool call refused where there had been 12,
and the comment on the pull request.

This split is the DEFAULT for agent workflows here. `claude.yml`
(interactive) is the one that posts through the action's own channel,
the tracking comment its tag mode creates and updates, never through
an agent-side `gh` write. The dependabot-fix
workflow (a `workflow_run` reusable plus a stub in every repo, 403
lines, and the `dangerous-triggers` zizmor ignore that existed only for
it, in eight `.github/zizmor.yml`) was RETIRED in 6.0.0, on two
measurements: 4,296 runs family-wide with zero successes — every run
that reached the action died at its actor gate (`allowed_bots` never
set), the rest skipped at the job `if` — and, decisively, a success
path the family's own Sonar gate refuses by design: the prompt's step 4
pushed the fix onto the Dependabot branch, and `check-sonar-gate.sh`
fails a Dependabot branch carrying any commit that is not Dependabot's.
Armed, it would have turned every PR it touched red. The 18 Dependabot CI
failures of its lifetime were all fixed by hand, which is the path that
stays: a red Dependabot bump is a human's to classify. Re-adding an
agent that writes on a Dependabot branch means a separate pull request
for the fix, a sentinel verdict and a deterministic post/verify step —
audit against the boundary above before adding any workflow that
relies on agent-side writes.

`claude.yml` keeps its `issue_comment` trigger under a line-scoped
`dangerous-triggers` entry in `.github/zizmor.yml` — here and in each
caller, for its stub — since zizmor 1.31.0 started reporting the trigger
unconditionally (2026-10). The trigger is owner-gated twice: the job `if`
admits only OWNER, MEMBER or COLLABORATOR comment authors (the owner alone
on these repositories), and claude-code-action re-checks write permission,
with neither `allowed_bots` nor `allowed_non_write_users` set. The job
checks out the default branch without persisted credentials and builds or
runs nothing from the repository, and `issue_comment` is the path actually
used (the family's two effective runs, both owner comments). The entry is
`claude.yml:<line>`, not an inline `# zizmor: ignore`: measured with 1.31.1,
an inline ignore covers the whole `on:` block and would hide a
`pull_request_target` added later, where the line-scoped entry leaves it
reported and lapses when the line moves. Re-evaluate if either gate
loosens. A lapse is an alert on the code scanning page and fails no
check: here the entry still named line 36 after a comment had pushed the
trigger to line 45, and the alert stayed open unseen until 2026-11-23
(the seven callers' entries were right that day). Since then
`tests/unit/zizmor-ignores.test.ts` holds the entry to the line of the
trigger, so the pull request that moves the line is the one that
re-reads it; the callers have no such test, and their stubs change only
with an adoption.

## Governance files

`SECURITY.md` and `CONTRIBUTING.md` exist here because this package is a
public npm artifact whose workflows run with repository credentials — the
reporting path and the local workflow have to be written down, not
inferred from a sibling repo.

There is deliberately **no `CHANGELOG.md`**: the changelog channel is the
GitHub release notes. That is a verdict, not an omission. A package whose
every release obliges seven repositories to act needs its notes to read as
adoption instructions, and a second file-based history would duplicate
that content and let the two drift. The obligation the verdict carries is
that the notes stay substantial — a channel nobody keeps is not a channel.

`ci.yml` and `publish.yml` call this repo's own reusable workflows
through the self-repository reference `$/` (a local `./` until 6.1.0;
the retired dependabot-fix stub did the same). Self-calling was
assumed circular; it is not — the caller fires once per completed build
and the callee resolves from the same commit. `$/` is also the honest
form here: it names this repository at the running commit, a SHA pin to
itself would need rewriting at every release, and `check-pins.sh` would
police a reference that has no second channel to disagree with.

`ci.yml` passes `SONAR_TOKEN` by name rather than `secrets: inherit`.
`inherit` hands every repository secret to the called workflow; in the
repo that hosts the workflows seven others call, that is the shape a
supply-chain attack needs. All seven sibling callers already name it
(one `SONAR_TOKEN` occurrence per `ci.yml`, counted 2026-08-30).

## Process

Same family doctrine as every repo: Conventional-Commits PR titles
(the squash commit IS the title), suites green before push, zero-issue
zero-duplication Sonar bar if wired (the new-code window verified before
merge, not after), docs updated in the same PR, and every substantive
wave ends with a targeted cleanup/simplification pass over its own
diff. The README speaks to the package's USER: what it gives, how to
install it and how to use it, with examples that compile. It never
explains how the package is built or why (owner's rule, 2026-11-22):
the full surface is the doc comments', the doctrine and its reasons are
this file's, the workflow is CONTRIBUTING.md's. No reference is
generated for this package, and the members of `HomeyAppOptions` and
`LibraryOptions` carry `//` notes that never reach the declarations, so
the README's tables stay the reference for the presets' options and the
workflows' inputs, without the reasons behind them. A rule stated in
both must say the same thing, and doctrine evolves HERE first.

Auto-merge is never armed on an authored PR (verdict 2026-09-07:
api-core#12 had it armed and merged 13 s before Copilot's review landed,
leaving two threads on a merged PR, one of them real). A PR is merged by
hand, on its FINAL head, once three things hold at once: every check is
SUCCESS or SKIPPED, the Sonar PR window is at zero open issues with the
gate OK, and every review thread is settled. The Dependabot lane
(`.github/workflows/dependabot.yml` arming `gh pr merge --auto` once CI
passes) is the one deliberate exception and stays as documented.

GitHub merge queues are gated on ORGANISATION ownership — "available
in any public repository owned by an organization" — and every repo in
this family is user-owned, so the `merge_group` event can never fire.
No workflow declares that trigger and the Sonar gate has no rule for
it: an event that cannot arrive needs no handling, and "inert but
harmless" is not a reason to keep configuration. Verified 2026-08
against the docs source; revisit only if a repo moves under an
organisation. That rule retires HANDLERS — configuration whose only
subject is an event nobody can raise, and whose removal leaves nothing
unrecorded. It does not retire an ADOPTED lint rule over a domain the
family lacks: `package-json/prefer-rolling-workspace-spec` runs at
`error` with zero `workspace:` specifiers across the eight repos, its
reason and drop condition at the rule site (`src/eslint/shared.ts`,
recorded 2026-08-30). The plugin-triage doctrine adopts strictly and
records refusals, so dropping that rule is a refusal: it either stays
adopted or lands in the refusal ledger with its class and reason — a
policy verdict for a release, never a silent deletion under this
paragraph.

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
waits for, forcing the adoption. Absence of a use case is not a
refusal of a practice: the three offs on `unicorn/comment-content`,
`string-content` and `id-match` — rules that enforce only what their
options declare, and the family declares nothing — were deleted
outright rather than ledgered, and `jsdoc/require-tags` (read with
65.2) stays unconfigured for the same reason: it requires only the
tags its options name on every block, and the family names none.

Dependabot's commit prefixes are pinned to `build(deps)` /
`build(deps-dev)` rather than inferred. The **subject** casing cannot
be pinned: `commit-message` accepts only `prefix`,
`prefix-development` and `include`, so Dependabot keeps matching each
repo's own history. Left alone by decision — a Dependabot commit
subject is not a contract, the PR title is, and the `PR title` check
already holds that one.
