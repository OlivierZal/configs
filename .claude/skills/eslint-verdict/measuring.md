# Measuring a candidate

The probe is ESLint's own `--rule`, which layers one rule over a
repository's real config, over the files its own lint covers:

```sh title="probe one rule over the files a repo's own lint covers"
npm run -s lint -- -f json | python3 -c 'import sys,json;print(" ".join(f["filePath"] for f in json.load(sys.stdin) if f["filePath"].endswith((".ts",".mts"))))' > /tmp/probe-files
node --max-old-space-size=8192 ./node_modules/eslint/bin/eslint.js $(cat /tmp/probe-files) \
  --rule '{"<plugin>/<rule>":["error","<option>"]}' -f json \
  | python3 -c 'import sys,json;d=json.load(sys.stdin);print(sum(len(f["messages"]) for f in d))'
```

What makes a number wrong:

- `--rule` reaches only the plugins the config loads. For another plugin,
  or for a rule bound to one language, write a probe config that extends
  the repository's own.
- Give it files, never the repository root: `.` and `**/*.ts` die with
  "could not find plugin".
- In a consumer, the version under test may be the nested copy under
  `node_modules/@olivierzal/configs/node_modules/`: `--no-save` leaves it
  in place. Prune it, then prove the resolution from the preset's own
  folder.
- With `-c <file>`, the base path is the current folder, and a file
  outside it is ignored in silence. Run the probe from the tree it
  measures.
- A type-aware probe over one tsconfig takes about two seconds, so run it
  typed: a syntax-only one misses sites.

Each limit was met on a real reading: `.claude/decisions/plugin-triage.md`,
"Measuring a candidate before adopting it".
