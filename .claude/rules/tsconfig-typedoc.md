---
paths:
  - 'tsconfig-bases/**'
  - '/tsconfig*.json'
  - 'src/typedoc/**'
  - 'src/vitest/**'
  - 'scripts/check-declarations.sh'
  - 'tests/unit/check-declarations.test.ts'
  - 'tests/unit/tsconfig-bases.test.ts'
  - 'tests/unit/typedoc-preset.test.ts'
---

# tsconfig bases and typedoc

The record is `.claude/decisions/tsconfig-typedoc.md`.

- No path option (`outDir`, `rootDir`, `include`) enters a base: in an
  extended tsconfig it resolves from the base's own folder, inside the
  consumer's `node_modules`. A test pins it.
- Two bases, `app` and `library`, and one overlay, `declarations`. Add no
  alias over them: four spellings of two bases is the shape that drifts.
- `skipLibCheck: true` stays in both bases. It also skips a repository's
  own `.d.ts` files, which is what the `declarations` overlay and
  `check-declarations.sh` are for: they prove each such file is checked,
  and that `typecheck` chains that program.
- The top-level `types` of `package.json` stays although nothing reads it:
  `package-json/require-types` asks for one.
- typedoc fails on every warning (`treatWarningsAsErrors`). When a README
  of the family starts to use a fence language, add it to
  `highlightLanguages` here.
- `typedoc` and its two plugins are declared in no field an installer
  reads. GitHub Packages strips `peerDependenciesMeta`, so an optional
  peer would reach every consumer as a mandatory one. They stay
  devDependencies here, for the real run in the suite, and each library
  declares its own.
