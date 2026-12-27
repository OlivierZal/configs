---
paths:
  - 'scripts/check-sonar-gate.sh'
  - '/sonar-project.properties'
  - '.github/workflows/ci.yml'
  - '.github/workflows/reusable-ci.yml'
  - 'tests/sonar-*.ts'
  - 'tests/unit/check-sonar-gate.test.ts'
---

# Sonar gate

The record is `.claude/decisions/sonar-gate.md`.

- The bar is stated once for the family, in `check-sonar-gate.sh`: no
  issue, no duplicated line, full coverage, every hotspot reviewed. A pull
  request answers for its new code; a push to `main` and the daily run
  answer for the whole project as well.
- The scan step holds the platform's own floor
  (`sonar.qualitygate.wait=true`); the script holds the bar, on the same
  analysis, which has to be the one of this commit.
- An absent measure is an empty window, as on a pull request of Markdown
  alone, and rejects nothing. A measure in a shape the script does not
  know fails. Keep the two apart.
- SonarCloud never runs on a Dependabot pull request, by choice: its token
  would enter the job that installs the version under review. The gate
  accepts such a pull request only when every commit is Dependabot's own.
- A fork's pull request fails: it carries source nobody analyzed. A
  stacked one has no analysis until it targets `main`.
- `ci / Sonar` stands in every ruleset of the family: never rename it. A
  new check ships first, reports on real pull requests, and only then
  enters the rulesets.
