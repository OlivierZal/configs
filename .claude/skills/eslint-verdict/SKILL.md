---
name: eslint-verdict
description: Judge whether the family adopts, refuses or configures an ESLint rule, option or plugin, and write the verdict where it belongs. Use for any question about a lint rule, for a plugin release to read, or when the audited-versions suite fails on a bump.
---

# Judge an ESLint rule, option, plugin or release

The criterion that opens `CLAUDE.md` decides. The steps below gather what
it needs.

1. **Look for a verdict that stands.** Grep the rule's name in
   `src/eslint/` and in `.claude/decisions/plugin-triage.md`. Reopen one
   only when the reason it gives has expired or was wrong.
2. **For a release, read its notes** from the `major.minor` that
   `src/eslint/audited-versions.ts` names: new rules, new options, changed
   defaults, widened checks. Read the rule's source when a claim matters.
3. **Find who owns the practice already.** Write the fault the candidate
   reports, lint it under the family's own config, and read which rules
   report it. "Nothing owns this" is a claim about every rule the presets
   load, so measure it.
4. **Measure it on the family's code**, over every consumer, with the
   probe in `measuring.md`. Read each finding of the widest option: what
   counts is what the rule does to the code, not how many times.
5. **Decide on the practice**, options included. A fixer is taken only
   when the error determines its correction.
6. **Write the verdict**, the measure and its date beside the reason:
   - adopted: at `error`, at its rule site;
   - refused, and some preset enables it: a live `'off'` at its rule site;
   - refused, and no preset enables it: a row of
     `src/eslint/refused-rules.ts`.
7. **Record it.** Move the entry of `audited-versions.ts` and add the
   reading to `.claude/decisions/plugin-triage.md`, under a heading with
   the version.
8. **Run the full suite.** A verdict on a fixer needs a real `--fix` run
   in `tests/unit/presets.test.ts`.

The version that ships it: a rule that can report is a minor, an option
removed from a preset is a major, a move of the ledger alone is a patch.

Do not script this. The ledger already fails on the cheap half, which
notes moved; the rest is judgment.
