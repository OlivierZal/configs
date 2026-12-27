# Sonar gate: the record

The dated record behind `.claude/rules/sonar-gate.md`. A rule says what holds
now; an entry here says what was measured, and what was refused, on its
day. When the two disagree, the rule is right and this file is history.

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
  split by TIME as the dependency doctrine (`dependencies.md`). The split is the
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
