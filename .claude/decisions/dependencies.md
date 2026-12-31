# Dependencies: the record

The dated record behind `.claude/rules/dependencies.md`. A rule says what holds
now; an entry here says what was measured, and what was refused, on its
day. When the two disagree, the rule is right and this file is history.

## The two Node floors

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
  `engines` at the device floor (22.20, what their code needs where it
  runs); below the install floor npm still installs, but only under an
  `EBADENGINE` warning — which is why the apps' 22.20 coverage leg
  installs at all, and why a fresh clone must be told the install floor
  rather than meet it as a warning. This package and the three apps
  derive `engines` the same way and state the device floor elsewhere.
  Recorded 2026-09-07 with the libraries' move to 22.22.2 (their 5.0.0
  adoption), moved 2026-09-27 with es-x; re-derive when the tree moves,
  never nudge by hand. Superseded on 2026-12-31, by the entry below.
- `.nvmrc` names the Node to develop on, 26, and no floor any more
  (2026-12-31, the owner's decision: the latest Node wherever a
  repository allows it). All ten do, this one and `enphase-mcp`
  included. Measured that day on Node 26.15.1 and npm 11.21.3: `npm ci`
  without one `EBADENGINE`, then `typecheck`, `lint`, `format`, the
  suites with their coverage, `docs` and `lint:package` or the apps'
  `build`, all green. What a build emits is the same to the byte on
  22.24.0 and on 26.15.1: `dist`, `.homeybuild`, the bundles of the two
  Workers.
  - The value is the major alone. `fnm` 1.39.0 takes the 26.15.1 it has
    for `26`, and refuses it for an exact `26.4.0` (measured). Cloudflare's
    build of a connector reads the file too, and takes a major (its
    documentation).
  - Nothing moved for the device. Every Homey platform runs the apps on
    Node 22 (Athom's documentation, read that day), so the libraries'
    `engines`, the apps' `compatibility` and the Node 22 legs stand. So
    does `engines` here: the apps' CI installs this package on Node 22.
  - The floor had a cost in the apps. Athom's CLI asks for Node 24 or
    newer, and `npx homey` settles without a word for the last version
    that takes the Node it finds: 4.4.0 on 22.24.0, 4.10.0 on 26.15.1.

## Exact pins of the audited packages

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

## The lock check

- `check-lock.sh` (8.12.0) is the fourth: it reads the lock and fails
  on a prerelease no manifest names exactly, the root's or a
  dependency's, as the lock restates them. A named prerelease is a
  decision: a library's alpha in the consumer that tries it, the
  `@emnapi` beta `@rolldown/binding-wasm32-wasi` asks for by its
  version. One a range admitted is whichever was newest the day the
  lock was written (a nightly, younger than the seven days Dependabot's
  `cooldown` waits), and `npm ci` says nothing of it — the TypeScript
  nightly of the 8.12.0 entry (`plugin-triage.md`) is the case that brought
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

## Consumers & adoption

Exact pins only (family doctrine): a release lands through one
adoption PR per consumer, which proves iso-behavior with
`eslint --print-config` diffs before/after on representative files.
Reusable-workflow callers pin a commit SHA with the release tag as its
version comment — never `@main`, and never a bare tag, which zizmor's
`unpinned-uses` flags. A DRY adoption installs the pack by `file:`,
which reads the tarball's manifest; the real re-pin reads the packument,
and the two differ by exactly the fields GitHub Packages strips (see
typedoc in `tsconfig-typedoc.md`). What a release installs is therefore
verified through the registry once published, never inferred from the
pack — the pack proves the code, the packument proves the install. A release that CHANGES policy (a naming
tightening, a new floor) is the opposite: every diff is a deliberate,
per-repo-classified change — a Dependabot bump that crosses such a
release is left red for a human to classify, never auto-fixed.

## Dependabot's commit prefixes

Dependabot's commit prefixes are pinned to `build(deps)` /
`build(deps-dev)` rather than inferred. The **subject** casing cannot
be pinned: `commit-message` accepts only `prefix`,
`prefix-development` and `include`, so Dependabot keeps matching each
repo's own history. Left alone by decision — a Dependabot commit
subject is not a contract, the PR title is, and the `PR title` check
already holds that one.
