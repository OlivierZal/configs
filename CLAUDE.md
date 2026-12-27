# CLAUDE.md

Shared tooling of the OlivierZal family, on two channels under one
`vX.Y.Z` tag: the npm package `@olivierzal/configs` (ESLint, Prettier,
tsconfig, typedoc and Vitest presets, compiled to `dist/`) and the
reusable GitHub workflows, which callers pin by commit SHA with the
release tag as the version comment.

Its consumers are the Homey apps `com.melcloud`, `com.heatzy` and
`com.melcloud.extension`, the SDKs `melcloud-api` and `heatzy-api`, the
runtimes they share, `api-core` and `homey-kit`, and the connector
`melcloud-mcp`. A change here is a change in each of them, and a doctrine
the family shares evolves here first.

## Commands

Run the full suite before any push. Read the exit codes: never judge a
check through `tail` or `grep`.

- `npm run typecheck`
- `npm run lint`, `npm run lint:fix`
- `npm run format`, `npm run format:fix`: Prettier, which ESLint does not
  cover.
- `npm run test:coverage`: 100 % on the four axes.
- `npm run lint:package`: a build, then `publint --strict`.
- One suite: `npx vitest run tests/unit/presets.test.ts`.

The scripts name the compiler by its path,
`node ./node_modules/@typescript/native/bin/tsc`. Never shorten it to
`tsc`: two installed packages declare that bin, and the path says which
one is meant.

## The criterion, before any decision on a rule

**A rule, or an option of a rule, is adopted or refused on the practice
it holds, and on nothing else.**

- A site count decides nothing, in either direction. Zero sites is no
  reason to adopt, many are no reason to refuse or to soften. A count is
  a measure: write it with its date beside the reason, never in its
  place.
- What presides is the modern best practice: what the rule protects, who
  already owns it (the compiler, the formatter, another rule), what the
  platform does, what current tools do by default.
- Over-engineering is no excuse to dodge one. The word names a mechanism
  that buys nothing the practice asks for, never the practice itself.
- Take an option only if it is the practice. It may state an external
  constraint, such as an identifier a platform imposes, never the absence
  of a need. Of two settings that each hold a practice, take the
  stricter.
- The code adapts to the rule, in the adoption that brings it.

The test of a verdict: read its reason with the numbers struck out. If
nothing is left, the count decided, and the verdict is to be made again.

## Always

- Before building a mechanism, establish what the platform already does.
- Remove a defect class rather than guard it. A comment that asserts an
  invariant is no mechanism: say what enforces it, or make something
  enforce it.
- Keep no configuration for an event that cannot happen here.
- README.md speaks to the package's user: what it gives, how to install
  it, how to use it, with examples that compile. How it is built, and
  why, goes under `.claude/`; the workflow, in CONTRIBUTING.md.
- There is no `CHANGELOG.md`, on purpose: the GitHub release notes are
  the channel, written as adoption instructions.

## Process

- `main` takes pull requests only, squashed. The title is the commit that
  lands, so it follows Conventional Commits.
- A change updates its companion docs in the same pull request: README.md,
  CONTRIBUTING.md, SECURITY.md and the doctrine files below.
- After a push, follow the pipelines to their end and act on the result:
  rerun an infrastructure failure, fix a real one.
- Every review thread, Copilot's or a person's, ends resolved: a code
  change when the point holds, a reasoned reply when it does not. Check a
  claim against its source before acting on it either way.
- Merge by hand, on the final head, once every check is green, Sonar
  shows no open issue and no duplicated line, on the new code and on the
  whole project alike, and every thread is settled. Never arm auto-merge
  on an authored pull request: only the Dependabot lane does.
- A substantive wave ends with a cleanup pass over its own diff.

## Where the rest lives

`.claude/rules/` holds the rules of one area each. A file there loads by
itself when a file its `paths` name is read. Read it yourself before
planning or reviewing a change in its area.

- `eslint-presets.md`: what the presets carry, how a verdict is written,
  naming, fixers, what belongs to Prettier, the webview floor.
- `tsconfig-typedoc.md`: the two bases, the declarations overlay, typedoc.
- `dependencies.md`: Node floors, exact pins, the cooldown, advisories,
  the lock.
- `workflows.md`: pins, the CI matrix, the reusables, the release guard,
  agent workflows.
- `sonar-gate.md`: the bar and the runs it judges.

`.claude/decisions/` is the dated record behind them, under the same
names, with `plugin-triage.md` for every ESLint release read and
`process.md` for this file. Nothing loads it: read the entry before
questioning or changing the rule it stands behind.

`.claude/skills/` holds the procedures: `eslint-verdict` to judge a rule,
an option, a plugin or a release, and `release`, which only a person
starts, with `/release`.

A change to a rule edits its line in `.claude/rules/` and adds its dated
entry to the record, in the same pull request. This file keeps what every
session needs, under 200 lines.
