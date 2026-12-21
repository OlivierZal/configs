import { describe, expect, it } from 'vitest'

import {
  type PostOutcome,
  allowedToolsOf,
  executionFixture,
  runOf,
  runPostStep,
  stepFinder,
} from '../agent-workflow.ts'

const stepBy = stepFinder('claude-code-review.yml', 'review')

const MARKER = '<!-- claude-code-review -->'

// A gh shim: the listing of the pull request's comments is answered
// from `GH_COMMENTS` through the posting script's OWN filter, run by a
// real jq, so the choice of the comment to update is the script's; a
// write is recorded with the body it carries.
const GH_SHIM = String.raw`#!/bin/bash
if [ "$1 $2" = 'api --paginate' ]; then
  jq -r "$5" <<< "$GH_COMMENTS"
  exit 0
fi
printf '%s\n--- body ---\n' "$*" >> "$GH_CALLS"
for argument in "$@"; do
  case "$argument" in
    body=@*) sed 's/^body=@//' <<< "$argument" | xargs cat >> "$GH_CALLS" ;;
    *.md) cat "$argument" >> "$GH_CALLS" ;;
  esac
done
`

// Two comments the review must leave alone: the marker written by
// somebody else, and another workflow's comment under the same bot.
const FOREIGN_COMMENTS = [
  { body: `${MARKER}\nquoted by a person`, id: 1000, user: { login: 'human' } },
  { body: '## Coverage', id: 1001, user: { login: 'github-actions[bot]' } },
]

const OWN_COMMENT = {
  body: `${MARKER}\n## Claude code review\n\nthe review of an earlier push`,
  id: 1002,
  user: { login: 'github-actions[bot]' },
}

// The verdict the prompt demands, with everything a Markdown comment
// may carry. The instructions are quoted ABOVE a decoy pair to pin the
// last-pair-wins rule.
const VERDICT_RESULT = [
  'Following "REVIEW COMMENT START ... REVIEW COMMENT END" as instructed.',
  'REVIEW COMMENT START',
  'a decoy the quoting paragraph opened',
  'REVIEW COMMENT END',
  'REVIEW COMMENT START',
  '- `src/retry.ts:42`: the delay is read before it is set.',
  '',
  '```ts',
  'const delay = 1',
  '```',
  'REVIEW COMMENT END',
].join('\n')

const HEAD_SHA = '0123456789abcdef0123456789abcdef01234567'
const RUN_URL = 'https://github.com/owner/repo/actions/runs/7'

const postReview = (
  result: string | null,
  comments: readonly unknown[] = FOREIGN_COMMENTS,
): PostOutcome =>
  runPostStep(stepBy('name', 'Post the review'), {
    environment: {
      EXECUTION_FILE: executionFixture(result),
      GH_COMMENTS: JSON.stringify(comments),
      HEAD_SHA,
      PR_NUMBER: '42',
      RUN_URL,
    },
    shim: GH_SHIM,
  })

describe('claude code review workflow', () => {
  // The boundary of every agent workflow here: the agent that reads a
  // pull request carries no write tool. The review ran from 2026-08-06
  // to 2026-12-21 without leaving one comment on one pull request: its
  // writes were the agent's, and nothing told a run that wrote nothing
  // from a run that had nothing to say.
  it('should give the agent exactly the read-only allowlist', () => {
    expect(allowedToolsOf(stepBy('id', 'review'))).toStrictEqual([
      'Read',
      'Glob',
      'Grep',
      'Bash(gh pr view:*)',
      'Bash(gh pr diff:*)',
    ])
  })

  it('should keep the posting script free of template injection', () => {
    expect(runOf(stepBy('name', 'Post the review'))).not.toContain('${{')
  })

  it('should post the first review as a comment of its own', () => {
    const { calls, status } = postReview(VERDICT_RESULT)

    expect(status).toBe(0)
    expect(calls).toContain('pr comment 42 --body-file')
    expect(calls).not.toContain('PATCH')
    // The comment opens on the marker the next run looks for, says
    // whose review it is and which commit it read.
    expect(calls).toContain(`--- body ---\n${MARKER}\n## Claude code review`)
    expect(calls).toContain(`${HEAD_SHA} · [run](${RUN_URL})`)
    // The LAST sentinel pair is the verdict: the decoy a quoting
    // paragraph opened is discarded, fences and blank lines survive.
    expect(calls).toContain('- `src/retry.ts:42`: the delay is read')
    expect(calls).toContain('```ts')
    expect(calls).not.toContain('decoy')
  })

  it('should rewrite its own comment on a later push, and no other', () => {
    const { calls, status } = postReview(VERDICT_RESULT, [
      ...FOREIGN_COMMENTS,
      OWN_COMMENT,
    ])

    expect(status).toBe(0)
    expect(calls).toContain(
      'api --method PATCH repos/owner/repo/issues/comments/1002',
    )
    expect(calls).not.toContain('pr comment')
    expect(calls).toContain('- `src/retry.ts:42`: the delay is read')
    expect(calls).not.toContain('the review of an earlier push')
  })

  it.each([
    { result: 'I read the pull request but forgot the sentinels.' },
    { result: null },
  ])('should fail loudly on a session that ended on $result', ({ result }) => {
    const { calls, status } = postReview(result, [OWN_COMMENT])

    expect(status).not.toBe(0)
    expect(calls).toBe('')
  })
})
