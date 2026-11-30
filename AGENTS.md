# vscode-terry

The Ternary Club VS Code extension: TERRY (`.try`) and TRUMAN (`.tru`) highlighting, diagnostics from
`terryc` and `truman`, and build and run commands.

## Contract

- Token definitions: `terryc/spec/tokens.json` in `ternary-club/terryc` and `truman/spec/tokens.json` in
  `ternary-club/truman`. The grammars are generated from them and never edited by hand.
- Languages: `terryc/spec/terry.md` and `truman/spec/truman.md`. Project requirements: `~/dev/projects/ternary-club/SPEC.md`.

## Build and test

```sh
npm install
npm run build        # bundles src/extension.ts into out/extension.js
npm test             # type check, unit tests, grammar tests
npm run package      # builds the .vsix
```

`npm test` runs the diagnostics against real tools when `TERRYC` and `TRUMAN` point to built executables:

```sh
TERRYC=$PWD/../terryc/build/terryc TRUMAN=$PWD/../truman/build/truman npm test
```

## Regenerate the grammar

```sh
npm run grammar                    # reads ../terryc/spec/tokens.json and ../truman/spec/tokens.json
npm run grammar -- terry-tokens.json truman-tokens.json
npm run grammar:check              # fails when a syntaxes/*.tmLanguage.json is stale
```

Commit the regenerated `syntaxes/terry.tmLanguage.json` and `syntaxes/truman.tmLanguage.json`. CI checks
out `ternary-club/terryc` and `ternary-club/truman` at `v1` and fails when a committed grammar differs from
what its token file produces.

## Branching

All v1 work lives on the `v1` branch. Nothing merges into `main` until every Ternary Club repository's
v1 work is done. Releases and publishing happen only after that joint merge.

## Repository rules

- TypeScript only. No code comments. No em dashes.
- The README is the product showcase. Update it and the GitHub description, topics and homepage
  whenever a user-facing feature, the stack or the release status changes.
- Documentation describes the current implementation only.
