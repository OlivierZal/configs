---
paths:
  - '/package.json'
  - '/package-lock.json'
  - '/.nvmrc'
  - '.github/dependabot.yml'
  - '.github/workflows/dependabot.yml'
  - '.github/workflows/dependency-review.yml'
  - 'scripts/check-lock.sh'
  - 'src/eslint/audited-versions.ts'
  - 'tests/unit/check-lock.test.ts'
  - 'tests/unit/export-contracts.test.ts'
---

# Dependencies

The record is `.claude/decisions/dependencies.md`.

## Node floors

- `engines` here is what the toolchain needs to install and run: the
  intersection of the ranges its own tree declares. Re-derive it when the
  tree moves, never copy it from a sibling nor nudge it.
- `.nvmrc` is no floor. It names the Node the whole family is developed on,
  `26`: the major alone, the same in every repository. `engines` says from
  which 26 on, 26.4 today.
- The device floor is another number, stated by the runtime libraries in
  `engines` and by the apps in `compatibility`. The CI is alone in testing
  on the Homey's Node: keep its Node 22 legs, and the apps' 22.20, as long
  as a Homey runs them.

## Versions

- Every package of `audited-versions.ts` that the presets ship is an exact
  pin, so that a consumer installs what was read. `eslint` is the one a
  consumer declares itself: the adoption carries
  `npm install -D eslint@~<the minor read>`.
- The two compilers are `npm:` aliases, which Dependabot never proposes:
  `typescript` for `@typescript/typescript6`, `@typescript/native` for
  `typescript`. Move them by hand in every repository, patches included.
  The first one stays as long as typescript-eslint and typedoc declare a
  TypeScript 6 peer.
- A version moved by hand is seven days old at least, and its lock is
  written with `npm install --before=<seven days ago>`. Two exceptions: a
  security fix, and a release that brings rules or options the reading
  adopts, with the versions it requires and no other.
- Dependabot's pull request is the signal of an adoption, never its
  vehicle: the Sonar gate refuses a branch of its own that carries anyone
  else's commit.

## Advisories

- No `overrides` and no defensive branch for an upstream advisory: the
  workaround outlives its cause. If the exposure looks serious, raise it
  with the owner.
- A tolerated advisory is dismissed on the alert itself, with one of
  GitHub's reasons and a written justification. `npm audit` is not the
  reference: it counts one entry per package of the chain.
- A pull request answers for what it introduces (`dependency-review.yml`),
  Dependabot for what is already there. Keep `fail-on-scopes: runtime` and
  `fail-on-severity: low`: a raised floor hides findings nobody looked at.

## Dependencies no file imports

- Ask whether a tool loads the package by name from a setting the presets
  emit, and answer by hiding the package, never by a grep.
- `eslint-import-resolver-typescript` is such a one. It stays in
  `dependencies`: the lookup happens in each consumer's lint.

## The lock

- `check-lock.sh` refuses a prerelease no manifest names exactly, and a
  registry entry without `integrity`. The remedy is in the lock, the
  script prints it. Never add an exemption to the script.
