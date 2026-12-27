# Workflows and their scripts: the record

The dated record behind `.claude/rules/workflows.md`. A rule says what holds
now; an entry here says what was measured, and what was refused, on its
day. When the two disagree, the rule is right and this file is history.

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
- `Test (Node latest)` must stay OUT of the required contexts: its
  `continue-on-error` keeps the RUN green, not the check run. Verified
  holding on all eight repos (re-read 2026-08-30, api-core included);
  deliberately NOT automated —
  reading rulesets needs an `administration: read` token on every CI
  run of every repo, which is a standing credential for a setting that
  changes once a decade. `latest` is a moving target, so requiring it
  would hand every Node release the power to block every merge in the
  family for a break that is not ours. An early-warning leg, not a gate.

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

## What moved out, and the declarations check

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
  tsconfig overlay (`tsconfig-typedoc.md`) states the program, the script proves the
  program reaches every own `.d.ts` the main program loads and that the gate runs it. Its
  suite drives it through `DECLARATION_FILES` (the fixtures have no main
  program to list) and `TSC` (this repo's compiler), so the resolution and
  the file listing it asserts on are the real ones.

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

## Self-calling, and the Sonar token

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

## No merge queue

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
