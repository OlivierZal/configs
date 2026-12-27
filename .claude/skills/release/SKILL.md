---
name: release
description: Release @olivierzal/configs, then adopt the release in its consumers.
disable-model-invocation: true
---

# Release, then adopt

A release obliges every consumer to act. It is done when the last one has
adopted it.

## Release

1. Version by the contract, not by who uses it. Removing an option or a
   workflow input, renaming a job or changing what a gate demands is a
   major; a rule that can report is a minor.
2. Bump `version` (`npm version X.Y.Z --no-git-tag-version`) in the pull
   request that carries the change. When the changes already wait on
   `main`, the bump has a pull request of its own, which says what the
   release carries. Either way its title ends with `(X.Y.Z)`.
3. Once it is merged, publish the GitHub release `vX.Y.Z` on that commit
   of `main`. Its notes are the only changelog: what moved, what each
   consumer has to do, what was measured.
4. Follow `publish.yml` to its end. It first waits for the CI of that
   commit.
5. Prove it through the registry with `npm view`, never from the packed
   tarball: GitHub Packages strips fields the tarball carries.

## Adopt, one pull request per consumer

1. In one commit, move the exact npm pin and every
   `uses: OlivierZal/configs/…@<sha> # vX.Y.Z`: `check-pins.sh` refuses a
   pair that disagrees. Move `eslint` too when its minor was read.
2. A release that should change nothing is proven by the output of
   `--print-config` on representative files, before and after. One that
   changes policy is classified difference by difference, and paid for in
   the consumer's code.
3. In the four libraries, run `gh workflow run docs.yml -f dry-run=true`
   and watch the build half: it is the only rehearsal of the release path.
4. A new required check enters the rulesets only after it has reported on
   real pull requests.
