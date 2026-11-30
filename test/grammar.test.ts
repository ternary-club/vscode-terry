import assert from "node:assert/strict";
import { test } from "node:test";
import { buildGrammar, buildTrumanGrammar, type Tokens, type TrumanTokens } from "../src/grammar";

const tokens: Tokens = {
  keywords: ["store", "goto"],
  sizes: ["tryte", "word"],
  reservedLabels: ["Continue", "End"],
  mnemonics: ["ADD", "ADDI"],
  operators: ["+", "+=", "<=>", "/\\"],
  patterns: {
    register: "\\b[123][a-i]\\b",
    label: "\\b[A-Z][A-Za-z0-9]*\\b",
    name: "\\b[a-z_][a-z0-9_]*\\b",
    decimal: "\\b[0-9]+\\b",
    ternary: "\\b0t[0-2]+\\b",
    balanced: "\\b0b[N01]+\\b",
    heptavintimal: "\\b0h[0-9A-Z]+\\b",
    char: "'.'",
    string: "\"[^\"]*\"",
  },
};

const matchOf = (repository: string): string => {
  const entry = (buildGrammar(tokens).repository as Record<string, { patterns: { match: string }[] }>)[repository];
  return entry.patterns[0].match;
};

test("word lists become whole-word alternations", () => {
  assert.equal(matchOf("keywords"), "\\b(?:store|goto)\\b");
  assert.equal(matchOf("reserved-labels"), "\\b(?:Continue|End)\\b");
});

test("operators are escaped and the longest alternative comes first", () => {
  const regex = new RegExp(`^(?:${matchOf("operators")})`);
  assert.equal(regex.exec("+= 1")?.[0], "+=");
  assert.equal(regex.exec("<=> 2")?.[0], "<=>");
  assert.equal(regex.exec("/\\ 2")?.[0], "/\\");
});

test("patterns are taken from the token file unchanged", () => {
  assert.equal(matchOf("registers"), tokens.patterns.register);
  assert.equal(matchOf("labels"), tokens.patterns.label);
});

const trumanTokens: TrumanTokens = {
  keywords: ["func", "end"],
  types: ["word", "trit"],
  constants: ["true", "unknown"],
  builtins: ["print", "print_str"],
  operators: ["<", "<=", "<=>"],
  patterns: {
    name: "\\b[a-z_][a-z0-9_]*\\b",
    decimal: "\\b[0-9]+\\b",
    ternary: "\\b0t[0-2]+\\b",
    balanced: "\\b0b[N01]+\\b",
    heptavintimal: "\\b0h[0-9A-Z]+\\b",
    char: "'.'",
    string: "\"[^\"]*\"",
  },
};

const trumanMatchOf = (repository: string): string => {
  const entry = (buildTrumanGrammar(trumanTokens).repository as Record<string, { patterns: { match: string }[] }>)[repository];
  return entry.patterns[0].match;
};

test("the TRUMAN grammar has its own scope and word lists", () => {
  assert.equal(buildTrumanGrammar(trumanTokens).scopeName, "source.truman");
  assert.equal(trumanMatchOf("keywords"), "\\b(?:func|end)\\b");
  assert.equal(trumanMatchOf("builtins"), "\\b(?:print|print_str)\\b");
  assert.equal(trumanMatchOf("types"), "\\b(?:word|trit)\\b");
});

test("TRUMAN operators put the longest alternative first", () => {
  const regex = new RegExp(`^(?:${trumanMatchOf("operators")})`);
  assert.equal(regex.exec("<=> 1")?.[0], "<=>");
});
