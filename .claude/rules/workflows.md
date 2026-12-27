---
paths:
  - '.github/**'
  - 'scripts/**'
  - 'tests/agent-workflow.ts'
  - 'tests/github-*.ts'
  - 'tests/unit/*-workflow*.test.ts'
  - 'tests/unit/check-{coverage-leg,pins,release}.test.ts'
  - 'tests/unit/claude-permission-mode.test.ts'
  - 'tests/unit/zizmor-ignores.test.ts'
---

# Workflows and their scripts

The record is `.claude/decisions/workflows.md`.

## Pins

- `check-pins.sh` derives each version comment from the upstream again at
  every run, and fails closed. An unverified comment is worse than none.
- `# untagged: <reason>` states a fact, that no tag reaches the commit.
  Prefer a pin on a real tag when the difference is proven inert.
- A reference to this repository never says `untagged:`. Its tag equals
  the npm pin, and one adoption moves both.
- Inside a reusable, reach this repository's own files through `$/`. A
  `./` resolves in the caller's checkout.

## The CI matrix

- Carry a flag inside its leg (`matrix.include`) rather than in a second
  input that has to agree with the first.
- Quote every entry of `node-versions`: `22.20` unquoted is 22.2.
- Each entry names a required check, `Test (Node <entry>)`, in every
  consumer's ruleset. Change the list and the rulesets together: a
  required check that never reports blocks every merge.
- `Test (Node latest)` stays out of the required checks.

## What a run here cannot prove

- A caller reads the scripts from
  `node_modules/@olivierzal/configs/scripts/`; this repository falls back
  on `scripts/`. A defect of the first path is invisible from here:
  `workflow-script-resolution.test.ts` holds that every job reading it
  installs first.
- `reusable-docs.yml` and `reusable-publish.yml` run on a release alone.
  After a change to either, each library dispatches the docs dry run
  before its next release.
- A breaking change of an input, a job name or a required check forces
  every consumer to move at once. Prefer an additive shape.

## The release guard

- `check-release.sh` lets a release go when the latest run of `ci.yml` for
  its commit, on the default branch, has succeeded. It waits eight minutes
  for a verdict that is not in.
- It reads five facts of a run: the commit, the workflow file, the branch,
  the repository and the event. Each one tells apart a run the platform's
  listing mixes in.
- A prerelease may come from any branch that has a run, so from one with a
  pull request, a draft included.

## Agent workflows

- The agent reads and decides; a deterministic step writes. The agent
  holds read tools alone and ends on a verdict between sentinel lines; the
  next step posts it, and fails the run when there is none. A green run
  then means the work was done, and an agent that reads untrusted text has
  nothing to write with.
- `claude.yml` is the one exception. It answers through the action's own
  tracking comment, never through an agent-side `gh`.
- On a pull request the action puts `CLAUDE.md`, `.claude` and `.mcp.json`
  back to the base branch's versions. The pull request's own are under
  `.claude-pr/`.
- No agent writes on a Dependabot branch. A red bump is a person's to
  classify.
- The `issue_comment` trigger of `claude.yml` is excused by its line in
  `.github/zizmor.yml`, never by an inline ignore, which would cover the
  whole `on:` block. Moving the line moves the entry.

## Secrets and events

- Pass a secret by its name, never with `secrets: inherit`.
- No `merge_group` handler: a merge queue needs an organization, and these
  repositories are a person's.
