export interface Tokens {
  keywords: string[];
  sizes: string[];
  reservedLabels: string[];
  mnemonics: string[];
  operators: string[];
  patterns: {
    register: string;
    label: string;
    name: string;
    decimal: string;
    ternary: string;
    balanced: string;
    heptavintimal: string;
    char: string;
    string: string;
  };
}

interface Rule {
  name: string;
  match: string;
}

const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&");

const wordAlternation = (words: string[]): string => `\\b(?:${words.join("|")})\\b`;

const operatorAlternation = (operators: string[]): string =>
  [...operators]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegex)
    .join("|");

const rule = (name: string, match: string): Rule => ({ name, match });

export function buildGrammar(tokens: Tokens) {
  const { patterns } = tokens;
  return {
    $schema: "https://raw.githubusercontent.com/martinring/tmlanguage/master/tmlanguage.json",
    name: "TERRY",
    scopeName: "source.terry",
    patterns: [
      { include: "#comments" },
      { include: "#strings" },
      { include: "#chars" },
      { include: "#numbers" },
      { include: "#keywords" },
      { include: "#sizes" },
      { include: "#mnemonics" },
      { include: "#registers" },
      { include: "#reserved-labels" },
      { include: "#labels" },
      { include: "#names" },
      { include: "#operators" },
    ],
    repository: {
      comments: { patterns: [rule("comment.line.number-sign.terry", "#.*$")] },
      strings: {
        patterns: [rule("string.quoted.double.terry", patterns.string)],
      },
      chars: { patterns: [rule("constant.character.terry", patterns.char)] },
      numbers: {
        patterns: [
          rule("constant.numeric.heptavintimal.terry", patterns.heptavintimal),
          rule("constant.numeric.balanced.terry", patterns.balanced),
          rule("constant.numeric.ternary.terry", patterns.ternary),
          rule("constant.numeric.decimal.terry", patterns.decimal),
        ],
      },
      keywords: { patterns: [rule("keyword.control.terry", wordAlternation(tokens.keywords))] },
      sizes: { patterns: [rule("storage.type.terry", wordAlternation(tokens.sizes))] },
      mnemonics: {
        patterns: [rule("support.function.mnemonic.terry", wordAlternation(tokens.mnemonics))],
      },
      registers: { patterns: [rule("variable.language.register.terry", patterns.register)] },
      "reserved-labels": {
        patterns: [rule("constant.language.label.terry", wordAlternation(tokens.reservedLabels))],
      },
      labels: { patterns: [rule("entity.name.label.terry", patterns.label)] },
      names: { patterns: [rule("variable.other.terry", patterns.name)] },
      operators: {
        patterns: [rule("keyword.operator.terry", operatorAlternation(tokens.operators))],
      },
    },
  };
}

export interface TrumanTokens {
  keywords: string[];
  types: string[];
  constants: string[];
  builtins: string[];
  operators: string[];
  patterns: {
    name: string;
    decimal: string;
    ternary: string;
    balanced: string;
    heptavintimal: string;
    char: string;
    string: string;
  };
}

export function buildTrumanGrammar(tokens: TrumanTokens) {
  const { patterns } = tokens;
  return {
    $schema: "https://raw.githubusercontent.com/martinring/tmlanguage/master/tmlanguage.json",
    name: "TRUMAN",
    scopeName: "source.truman",
    patterns: [
      { include: "#comments" },
      { include: "#strings" },
      { include: "#chars" },
      { include: "#numbers" },
      { include: "#keywords" },
      { include: "#types" },
      { include: "#constants" },
      { include: "#builtins" },
      { include: "#names" },
      { include: "#operators" },
    ],
    repository: {
      comments: { patterns: [rule("comment.line.number-sign.truman", "#.*$")] },
      strings: { patterns: [rule("string.quoted.double.truman", patterns.string)] },
      chars: { patterns: [rule("constant.character.truman", patterns.char)] },
      numbers: {
        patterns: [
          rule("constant.numeric.heptavintimal.truman", patterns.heptavintimal),
          rule("constant.numeric.balanced.truman", patterns.balanced),
          rule("constant.numeric.ternary.truman", patterns.ternary),
          rule("constant.numeric.decimal.truman", patterns.decimal),
        ],
      },
      keywords: { patterns: [rule("keyword.control.truman", wordAlternation(tokens.keywords))] },
      types: { patterns: [rule("storage.type.truman", wordAlternation(tokens.types))] },
      constants: { patterns: [rule("constant.language.truman", wordAlternation(tokens.constants))] },
      builtins: {
        patterns: [rule("support.function.builtin.truman", wordAlternation(tokens.builtins))],
      },
      names: { patterns: [rule("variable.other.truman", patterns.name)] },
      operators: {
        patterns: [rule("keyword.operator.truman", operatorAlternation(tokens.operators))],
      },
    },
  };
}

export const serializeGrammar = (tokens: Tokens): string =>
  `${JSON.stringify(buildGrammar(tokens), null, 2)}\n`;

export const serializeTrumanGrammar = (tokens: TrumanTokens): string =>
  `${JSON.stringify(buildTrumanGrammar(tokens), null, 2)}\n`;
