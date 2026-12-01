import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  type RunResult,
  asArray,
  asRecord,
  repoRoot,
  reusableCi,
  runScript,
} from '../helpers.ts'

type Packages = Readonly<Record<string, Readonly<Record<string, unknown>>>>

const script = path.join(repoRoot, 'scripts/check-lock.sh')

const MODULES = 'node_modules/'

// The check reads that the field is there, npm what it holds.
const DIGEST = 'sha512-0000'

// Each case writes the lock it describes: only `packages` is read, so
// a case states the few entries that make it and nothing else.
const checkAsWritten = (packages: Packages): RunResult => {
  const root = mkdtempSync(path.join(tmpdir(), 'lock-'))
  writeFileSync(
    path.join(root, 'package-lock.json'),
    JSON.stringify({ packages }),
  )
  return runScript(script, { args: [root] })
}

// The prerelease cases state versions and names, all they are about:
// each locked package gets here the digest a real lock holds it to.
const check = (packages: Packages): RunResult =>
  checkAsWritten(
    Object.fromEntries(
      Object.entries(packages).map(([entryPath, entry]) => [
        entryPath,
        entryPath.includes(MODULES) ? { integrity: DIGEST, ...entry } : entry,
      ]),
    ),
  )

const NIGHTLY = '7.1.0-dev.20261121.1'

// The tree npm 10 and 11 both resolve from this package's manifest
// (2026-11-21), cut down to the entries that tell the story: the
// family's 7.0 compiler at the root, the parser's optional peer on a
// 7.1, and the nightly npm nests to settle it, with one of the binaries
// that nightly names in turn.
const nestedNightly: Packages = {
  '': { devDependencies: { '@typescript/native': 'npm:typescript@^7.0.2' } },
  'node_modules/@typescript/native': { version: '7.0.2' },
  'node_modules/@typescript-eslint/utils': { version: '8.73.0' },
  'node_modules/@typescript-eslint/utils/node_modules/@typescript/native': {
    optionalDependencies: { '@typescript/typescript-linux-x64': NIGHTLY },
    version: NIGHTLY,
  },
  'node_modules/@typescript-eslint/utils/node_modules/@typescript/typescript-linux-x64':
    { version: NIGHTLY },
  'node_modules/@typescript-eslint/utils/node_modules/@typescript-eslint/typescript-estree':
    {
      peerDependencies: {
        '@typescript/native':
          'npm:typescript@>=7.1.0-dev.20261009.1 || >=7.1.0-beta <7.1.0-dev',
      },
      version: '8.73.0',
    },
}

const checkSteps = asArray(
  asRecord(asRecord(reusableCi.jobs, 'jobs').check, 'check').steps,
  'steps',
)

describe('the lock check', () => {
  it('accepts a lock that holds no prerelease', () => {
    const { output, status } = check({
      '': { dependencies: { eslint: '^10.15.0' } },
      'node_modules/eslint': { version: '10.15.0' },
    })

    expect(status).toBe(0)
    expect(output).toContain(
      'checked 1 locked package(s): none without a digest, 0 prerelease(s)',
    )
  })

  // A version and nothing to hold it to: `npm ci` installs what the
  // registry answers for it, and says nothing.
  it('rejects a package locked with no digest', () => {
    const { output, status } = checkAsWritten({
      'node_modules/eslint': { integrity: DIGEST, version: '10.15.0' },
      'node_modules/ms': { version: '2.1.3' },
    })

    expect(status).toBe(1)
    expect(output).toContain(
      'locks ms@2.1.3 at node_modules/ms with no `integrity`',
    )
    expect(output).not.toContain('eslint@')
  })

  // Neither has a tarball of its own: a link points at a directory, and
  // a bundled package arrives inside its parent's, under the parent's
  // digest.
  it('accepts a link and a bundled package, which carry no digest', () => {
    const { output, status } = checkAsWritten({
      'node_modules/npm': { integrity: DIGEST, version: '11.20.0' },
      'node_modules/npm/node_modules/semver': {
        inBundle: true,
        version: '7.8.0',
      },
      'node_modules/workspace': { link: true, resolved: 'packages/workspace' },
      'packages/workspace': { version: '1.0.0' },
    })

    expect(status).toBe(0)
    expect(output).toContain('checked 3 locked package(s)')
  })

  // A lock that fails both proofs says so in one run.
  it('reports a missing digest and a floating prerelease together', () => {
    const { output, status } = checkAsWritten({
      'node_modules/@vitest/browser': {
        integrity: DIGEST,
        version: '5.0.0-beta.9',
      },
      'node_modules/ms': { version: '2.1.3' },
      'node_modules/vitest': {
        integrity: DIGEST,
        peerDependencies: { '@vitest/browser': '^5.0.0-beta.5 || >=5.0.0' },
        version: '5.0.0',
      },
    })

    expect(status).toBe(1)
    expect(output).toContain('locks ms@2.1.3')
    expect(output).toContain('resolves @vitest/browser@5.0.0-beta.9')
  })

  // One line, for the entry nobody named: the binary beneath it is
  // named by the nightly's own manifest, and reporting it too would
  // bury the cause under its consequences.
  it('rejects the nightly an optional peer nests', () => {
    const { output, status } = check(nestedNightly)

    expect(status).toBe(1)
    expect(output).toContain(
      `resolves @typescript/native@${NIGHTLY} at node_modules/@typescript-eslint/utils/node_modules/@typescript/native`,
    )
    expect(output).not.toContain('typescript-linux-x64')
  })

  // A floor is not a name: the lock holds whichever prerelease was the
  // newest when it was written.
  it('rejects a prerelease resolved from a caret on an older one', () => {
    const { output, status } = check({
      'node_modules/@vitest/browser': { version: '5.0.0-beta.9' },
      'node_modules/vitest': {
        peerDependencies: { '@vitest/browser': '^5.0.0-beta.5 || >=5.0.0' },
        version: '5.0.0',
      },
    })

    expect(status).toBe(1)
    expect(output).toContain('resolves @vitest/browser@5.0.0-beta.9')
  })

  // The ways a manifest writes a version down. The first two are the
  // shapes a fresh resolution of this package holds today
  // (`@rolldown/binding-wasm32-wasi`, then `@napi-rs/wasm-runtime`, on
  // `@emnapi/core`); the third is how the 6/7 layout spells a compiler,
  // and the last three what npm itself reads as a version.
  it.each([
    { name: 'on its own', spec: '2.0.0-beta.2' },
    { name: 'as one side of an alternative', spec: '^1.7.1 || 2.0.0-beta.2' },
    { name: 'behind an alias', spec: 'npm:core@2.0.0-beta.2' },
    {
      name: 'behind an alias of a scoped package',
      spec: 'npm:@scope/core@2.0.0-beta.2',
    },
    { name: 'behind an equals sign', spec: '=2.0.0-beta.2' },
    { name: 'after an equals sign and a space', spec: '= 2.0.0-beta.2' },
    { name: 'with a v', spec: 'v2.0.0-beta.2' },
  ])('accepts a prerelease a dependency names $name', ({ spec }) => {
    const { output, status } = check({
      'node_modules/@emnapi/core': { version: '2.0.0-beta.2' },
      'node_modules/binding': {
        dependencies: { '@emnapi/core': spec },
        version: '1.0.0',
      },
    })

    expect(status).toBe(0)
    expect(output).toContain('1 prerelease(s), none chosen by a range')
  })

  it.each([
    'dependencies',
    'devDependencies',
    'optionalDependencies',
    'peerDependencies',
  ])('reads the name the root writes in %s', (field) => {
    const { status } = check({
      '': { [field]: { '@emnapi/core': '2.0.0-beta.2' } },
      'node_modules/@emnapi/core': { version: '2.0.0-beta.2' },
    })

    expect(status).toBe(0)
  })

  // The libraries' alpha flow, on both of its sides: the consumer pins
  // the alpha it tries, that alpha pins the one it was built on, which
  // pins its own in turn, and the library's own branch carries the alpha
  // as its version. A name holds through any number of such links.
  it('accepts the alphas of a release in progress', () => {
    const { status } = check({
      '': {
        dependencies: { '@olivierzal/melcloud-api': '63.0.0-alpha.0' },
        version: '47.0.0-alpha.0',
      },
      'node_modules/@olivierzal/api-core': {
        dependencies: { '@olivierzal/temporal': '1.0.0-alpha.4' },
        version: '3.0.0-alpha.1',
      },
      'node_modules/@olivierzal/melcloud-api': {
        dependencies: { '@olivierzal/api-core': '3.0.0-alpha.1' },
        version: '63.0.0-alpha.0',
      },
      'node_modules/@olivierzal/temporal': { version: '1.0.0-alpha.4' },
    })

    expect(status).toBe(0)
  })

  // A name counts when the manifest that writes it is itself settled.
  // `vitest` and `@vitest/coverage-v8` name each other at their own
  // version, betas included: on two carets the pair moves from one beta
  // to the next with no manifest change, each vouching for the other.
  it('rejects two prereleases a range chose that name each other', () => {
    const { output, status } = check({
      '': {
        devDependencies: {
          '@vitest/coverage-v8': '^5.0.0-beta.1',
          vitest: '^5.0.0-beta.1',
        },
      },
      'node_modules/@vitest/coverage-v8': {
        peerDependencies: { vitest: '5.0.0-beta.6' },
        version: '5.0.0-beta.6',
      },
      'node_modules/@vitest/spy': { version: '5.0.0-beta.6' },
      'node_modules/vitest': {
        dependencies: { '@vitest/spy': '5.0.0-beta.6' },
        peerDependencies: { '@vitest/coverage-v8': '5.0.0-beta.6' },
        version: '5.0.0-beta.6',
      },
    })

    expect(status).toBe(1)
    expect(output).toContain('resolves vitest@5.0.0-beta.6')
    expect(output).toContain('resolves @vitest/coverage-v8@5.0.0-beta.6')
  })

  // The same pair, written down: nothing floats.
  it('accepts that pair once the manifest names it', () => {
    const { status } = check({
      '': {
        devDependencies: {
          '@vitest/coverage-v8': '5.0.0-beta.6',
          vitest: '5.0.0-beta.6',
        },
      },
      'node_modules/@vitest/coverage-v8': {
        peerDependencies: { vitest: '5.0.0-beta.6' },
        version: '5.0.0-beta.6',
      },
      'node_modules/vitest': {
        peerDependencies: { '@vitest/coverage-v8': '5.0.0-beta.6' },
        version: '5.0.0-beta.6',
      },
    })

    expect(status).toBe(0)
  })

  // A lockfileVersion 1 lock keeps its tree elsewhere: read as an empty
  // one, it would pass with nothing checked.
  it('rejects a lock it cannot read the packages of', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'lock-'))
    writeFileSync(
      path.join(root, 'package-lock.json'),
      JSON.stringify({ dependencies: { ms: { version: '3.0.0-canary.1' } } }),
    )
    const { output, status } = runScript(script, { args: [root] })

    expect(status).toBe(1)
    expect(output).toContain('has no `packages` map')
  })
})

describe('the reusable CI workflow', () => {
  // A script nothing runs guards nothing. The resolution assigns a path
  // and a separate line invokes it, so both halves are pinned.
  it('runs the lock check in the check job', () => {
    const run = checkSteps
      .map((step) => asRecord(step, 'step').run)
      .find(
        (candidate) =>
          typeof candidate === 'string' && candidate.includes('check-lock.sh'),
      )

    expect(run).toMatch(/^bash "\$script"$/mv)
  })
})
