import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSource, ExecutableNotFound } from "../src/checker";

const terryc = process.env.TERRYC;

test("a missing executable is reported as not found", async () => {
  await assert.rejects(checkSource("terryc-does-not-exist", "tryte a\n"), ExecutableNotFound);
});

test("valid source yields no diagnostics", { skip: !terryc }, async () => {
  assert.deepEqual(await checkSource(terryc!, "tryte a = 1\nStart\n    1a = a\n"), []);
});

test("invalid source yields one-based diagnostics", { skip: !terryc }, async () => {
  const diagnostics = await checkSource(terryc!, "tryte a = 1\nFoo\n a = = 2\n");
  assert.deepEqual(diagnostics, [{ line: 3, column: 6, message: "expected a value" }]);
});

const truman = process.env.TRUMAN;

test("valid TRUMAN source yields no diagnostics", { skip: !truman }, async () => {
  assert.deepEqual(await checkSource(truman!, "func main()\n    print(1)\nend\n"), []);
});

test("invalid TRUMAN source yields one-based diagnostics", { skip: !truman }, async () => {
  const diagnostics = await checkSource(truman!, "func main()\n  x = 1\nend\n");
  assert.deepEqual(diagnostics, [{ line: 2, column: 3, message: "unknown name 'x'" }]);
});
