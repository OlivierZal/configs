import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { parse } from 'yaml'

import { asArray, asRecord, asString, repoRoot, runScript } from './helpers.ts'

type Step = Record<string, unknown>

export interface PostOutcome {
  readonly calls: string
  readonly status: number
}

// The steps of one job of an agent workflow, looked up by a key and
// its value (`id`, `name`): a suite names the step it is about and
// gets a throw, not an `undefined`, when the workflow no longer has it.
export const stepFinder = (
  file: string,
  job: string,
): ((key: string, value: string) => Step) => {
  const workflow: unknown = parse(
    readFileSync(path.join(repoRoot, '.github/workflows', file), 'utf8'),
  )
  const { jobs } = asRecord(workflow, file)
  const { steps } = asRecord(asRecord(jobs, 'jobs')[job], job)
  const stepList = asArray(steps, `${job} steps`).map((step) =>
    asRecord(step, `${job} step`),
  )
  return (key, value) => {
    const found = stepList.find((step) => step[key] === value)
    if (found === undefined) {
      throw new TypeError(`no step of ${job} with ${key} = ${value}`)
    }
    return found
  }
}

export const runOf = (step: Step): string => asString(step.run, 'step run')

// The tools an agent step is allowed: one variadic `--allowedTools`
// flag, its quoted groups split so no line of the folded scalar
// exceeds the print width (`yml/max-len`).
export const allowedToolsOf = (step: Step): string[] => {
  const claudeArgs = asString(
    asRecord(step.with, 'agent inputs').claude_args,
    'claude_args',
  )
  const [, groups = ''] = /--allowedTools(?<groups>(?: "[^"]+")+)/v.exec(
    claudeArgs,
  ) ?? ['', '']
  return groups
    .matchAll(/"(?<tools>[^"]+)"/gv)
    .flatMap(({ groups: { tools = '' } = {} }) => tools.split(','))
    .toArray()
}

// The file claude-code-action leaves behind: the session's messages,
// the last `result` being what the agent ended on. `null` stands for a
// session that ended on none.
export const executionFixture = (result: string | null): string => {
  const workDir = mkdtempSync(path.join(tmpdir(), 'agent-exec-'))
  const file = path.join(workDir, 'execution.json')
  const messages: unknown[] = [
    { type: 'system' },
    ...(result === null ? [] : [{ result, type: 'result' }]),
  ]
  writeFileSync(file, JSON.stringify(messages))
  return file
}

// Runs a posting step for real, without a network or a repository:
// `shim` stands in for `gh` and records every write it is asked for in
// the file `GH_CALLS` names. The outcome is that log rather than the
// script's output. `bash -e` is the shell the runner gives a `run`.
export const runPostStep = (
  step: Step,
  {
    environment,
    shim,
  }: { readonly environment: NodeJS.ProcessEnv; readonly shim: string },
): PostOutcome => {
  const workDir = mkdtempSync(path.join(tmpdir(), 'agent-post-'))
  const ghCalls = path.join(workDir, 'gh-calls.log')
  writeFileSync(ghCalls, '')
  writeFileSync(path.join(workDir, 'gh'), shim, { mode: 0o755 })
  const scriptPath = path.join(workDir, 'post.sh')
  writeFileSync(scriptPath, runOf(step))
  const { status } = runScript('bash', {
    args: ['-e', scriptPath],
    env: {
      GH_CALLS: ghCalls,
      GH_REPO: 'owner/repo',
      GH_TOKEN: 'test-token',
      PATH: `${workDir}:${process.env.PATH ?? ''}`,
      RUNNER_TEMP: workDir,
      ...environment,
    },
  })
  return { calls: readFileSync(ghCalls, 'utf8'), status }
}
