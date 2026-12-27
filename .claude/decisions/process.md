# Process: the record

The dated record behind the "Process" section of `CLAUDE.md`, and behind
the `release` skill.

## The family

Shared tooling for the OlivierZal repo family — EIGHT repos as of
2026-08-30: three Homey apps (`com.melcloud`, `com.heatzy`,
`com.melcloud.extension`), two API SDKs (`melcloud-api`, `heatzy-api`),
the two shared runtimes they build on (`api-core`, `homey-kit`), and
this package. That makes SEVEN consumers — every repo but this one.
Prefer naming the set over counting it: the numbers below went stale
the day `api-core` joined, in every repo at once, because nothing
machine-checkable holds them. Two delivery channels: the npm package
`@olivierzal/configs` (eslint/prettier/tsconfig/typedoc/vitest presets,
compiled to `dist/`) and reusable GitHub workflows pinned by commit
SHA, the release tag as the pin's version comment. `vX.Y.Z` tags serve
both channels — bump once, release once.

## Governance files

`SECURITY.md` and `CONTRIBUTING.md` exist here because this package is a
public npm artifact whose workflows run with repository credentials — the
reporting path and the local workflow have to be written down, not
inferred from a sibling repo.

There is deliberately **no `CHANGELOG.md`**: the changelog channel is the
GitHub release notes. That is a verdict, not an omission. A package whose
every release obliges seven repositories to act needs its notes to read as
adoption instructions, and a second file-based history would duplicate
that content and let the two drift. The obligation the verdict carries is
that the notes stay substantial — a channel nobody keeps is not a channel.

## Process

Same family doctrine as every repo: Conventional-Commits PR titles
(the squash commit IS the title), suites green before push, zero-issue
zero-duplication Sonar bar if wired (the new-code window verified before
merge, not after), docs updated in the same PR, and every substantive
wave ends with a targeted cleanup/simplification pass over its own
diff. The README speaks to the package's USER: what it gives, how to
install it and how to use it, with examples that compile. It never
explains how the package is built or why (owner's rule, 2026-11-22):
the full surface is the doc comments', the doctrine and its reasons are
`CLAUDE.md`'s and `.claude/`'s, the workflow is CONTRIBUTING.md's. No reference is
generated for this package, and the members of `HomeyAppOptions` and
`LibraryOptions` carry `//` notes that never reach the declarations, so
the README's tables stay the reference for the presets' options and the
workflows' inputs, without the reasons behind them. A rule stated in
both must say the same thing, and doctrine evolves HERE first.

Auto-merge is never armed on an authored PR (verdict 2026-09-07:
api-core#12 had it armed and merged 13 s before Copilot's review landed,
leaving two threads on a merged PR, one of them real). A PR is merged by
hand, on its FINAL head, once three things hold at once: every check is
SUCCESS or SKIPPED, the Sonar PR window is at zero open issues with the
gate OK, and every review thread is settled. The Dependabot lane
(`.github/workflows/dependabot.yml` arming `gh pr merge --auto` once CI
passes) is the one deliberate exception and stays as documented.

## Releases

The bump may have a pull request of its own (2026-12-27, for 11.0.0). The
vitest 5 peer had waited on `main` since 2026-12-23 on purpose: it asked
nothing of a project already on vitest 5, so it was not worth a release
by itself, and two plugin patches had joined it. The `release` skill knew
one case, the bump in the pull request that carries the change, and the
review of #224 quoted it against the release. The skill names both now.
In both, the title ends with the version, so that the log of `main` reads
as the list of the releases.
