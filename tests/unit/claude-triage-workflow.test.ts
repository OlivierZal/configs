import { describe, expect, it } from 'vitest'

import {
  type PostOutcome,
  allowedToolsOf,
  executionFixture,
  runOf,
  runPostStep,
  stepFinder,
} from '../agent-workflow.ts'

const stepBy = stepFinder('claude-issue-triage.yml', 'triage')

// A gh shim that serves `label list` and records every write, so the
// posting script runs for real without a network or a repository.
const GH_SHIM = String.raw`#!/bin/bash
if [ "$1 $2" = 'label list' ]; then
  printf 'bug\nenhancement\n'
  exit 0
fi
printf '%s\n' "$*" >> "$GH_CALLS"
if [ "$1 $2" = 'issue comment' ]; then
  printf -- '--- body ---\n' >> "$GH_CALLS"
  cat "$5" >> "$GH_CALLS"
fi
`

// The verdict the prompt demands: sentinel lines, a comment free to
// carry newlines, backticks and fences — everything that broke the
// JSON-in-prose protocol on its first live run. The instructions are
// quoted ABOVE a decoy pair to pin the last-pair-wins rule.
const VERDICT_RESULT = [
  'Following "TRIAGE COMMENT START ... TRIAGE COMMENT END" as instructed.',
  'TRIAGE COMMENT START',
  'a decoy the quoting paragraph opened',
  'TRIAGE COMMENT END',
  'TRIAGE LABELS: bug, invented-label',
  'TRIAGE COMMENT START',
  'Likely cause: `toWallClock` in',
  '',
  '```ts',
  'const x = 1',
  '```',
  '',
  'Missing: the timezone.',
  'TRIAGE COMMENT END',
].join('\n')

const postVerdict = (result: string | null): PostOutcome =>
  runPostStep(stepBy('name', 'Post the verdict'), {
    environment: {
      EXECUTION_FILE: executionFixture(result),
      ISSUE_NUMBER: '42',
    },
    shim: GH_SHIM,
  })

describe('claude issue triage workflow', () => {
  // The boundary this workflow exists to hold: the agent that reads
  // untrusted issue text carries no write tool. The 2026-08-17 incident
  // (two green runs, zero comment, zero label) came from trusting an
  // agent-side write to a permission layer that silently denied it.
  it('should give the agent exactly the read-only allowlist', () => {
    expect(allowedToolsOf(stepBy('id', 'analyze'))).toStrictEqual([
      'Read',
      'Glob',
      'Grep',
      'Bash(gh issue view:*)',
      'Bash(gh issue list:*)',
      'Bash(gh label list:*)',
      'Bash(gh search:*)',
    ])
  })

  it('should keep the posting script free of template injection', () => {
    expect(runOf(stepBy('name', 'Post the verdict'))).not.toContain('${{')
  })

  it('should post the comment and only the labels the repo carries', () => {
    const { calls, status } = postVerdict(VERDICT_RESULT)

    expect(status).toBe(0)
    expect(calls).toContain('issue edit 42 --add-label bug')
    expect(calls).not.toContain('invented-label')
    expect(calls).toContain('issue comment 42 --body-file')
    // The LAST sentinel pair is the verdict: the decoy a quoting
    // paragraph opened is discarded, fences and blank lines survive.
    expect(calls).toContain('Likely cause: `toWallClock` in')
    expect(calls).toContain('```ts')
    expect(calls).toContain('Missing: the timezone.')
    expect(calls).not.toContain('decoy')
  })

  it('should post a comment when the agent picked no label', () => {
    const { calls, status } = postVerdict(
      [
        'TRIAGE LABELS: none',
        'TRIAGE COMMENT START',
        'Nothing matched.',
        'TRIAGE COMMENT END',
      ].join('\n'),
    )

    expect(status).toBe(0)
    expect(calls).not.toContain('issue edit')
    expect(calls).toContain('issue comment 42 --body-file')
  })

  it('should fail loudly when the agent produced no verdict', () => {
    const { calls, status } = postVerdict(
      'I analyzed the issue but forgot the sentinels.',
    )

    expect(status).not.toBe(0)
    expect(calls).toBe('')
  })

  it('should fail loudly when the agent produced no result at all', () => {
    const { calls, status } = postVerdict(null)

    expect(status).not.toBe(0)
    expect(calls).toBe('')
  })
})
