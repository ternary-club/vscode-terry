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
out `ternary-club/terryc` and `ternary-club/truman` at `v1.0.0` and fails when a committed grammar differs from
what its token file produces.

## Branching and releases

`main` is the released line. Changes land through a branch and a pull request, and CI runs on pull
requests and on `main`. A release is a `vX.Y.Z` tag on `main`. Sibling Ternary Club repositories are
consumed at their release tags (currently `v1.0.0`).
Pushing a tag packages the extension with the tag's version, attaches the `.vsix` to a GitHub release
and publishes it to the Visual Studio Marketplace through trusted publishing (GitHub OIDC; the `ternary-club`
publisher's policy names this repository and `build.yml`, so renaming either breaks publishing) and, when the
`OVSX_PAT` secret is set, to Open VSX.

## Repository rules

- TypeScript only. No code comments. No em dashes.
- The README is the product showcase. Update it and the GitHub description, topics and homepage
  whenever a user-facing feature, the stack or the release status changes.
- Documentation describes the current implementation only.
