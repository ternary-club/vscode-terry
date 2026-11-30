import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { serializeGrammar, serializeTrumanGrammar } from "../src/grammar";

const root = resolve(__dirname, "..");

const targets = [
  {
    output: resolve(root, "syntaxes/terry.tmLanguage.json"),
    tokens: resolve(root, "../terryc/spec/tokens.json"),
    serialize: serializeGrammar,
  },
  {
    output: resolve(root, "syntaxes/truman.tmLanguage.json"),
    tokens: resolve(root, "../truman/spec/tokens.json"),
    serialize: serializeTrumanGrammar,
  },
];

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const [terryTokens, trumanTokens] = args.filter((arg) => !arg.startsWith("--")).map((arg) => resolve(arg));
const overrides = [terryTokens, trumanTokens];

let stale = false;
targets.forEach((target, index) => {
  const tokensPath = overrides[index] ?? target.tokens;
  const grammar = target.serialize(JSON.parse(readFileSync(tokensPath, "utf8")));
  if (!checkOnly) {
    writeFileSync(target.output, grammar);
  } else if (readFileSync(target.output, "utf8") !== grammar) {
    console.error(`${target.output} is out of date with ${tokensPath}. Run npm run grammar.`);
    stale = true;
  }
});
if (stale) process.exit(1);
