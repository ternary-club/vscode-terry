import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDiagnostics } from "../src/diagnostics";

test("parses an empty diagnostic list", () => {
  assert.deepEqual(parseDiagnostics("[]\n"), []);
});

test("parses diagnostics with one-based positions", () => {
  const output = '[{"line":3,"column":6,"message":"expected a value"},{"line":7,"column":1,"message":"unknown label"}]\n';
  assert.deepEqual(parseDiagnostics(output), [
    { line: 3, column: 6, message: "expected a value" },
    { line: 7, column: 1, message: "unknown label" },
  ]);
});

test("keeps escaped quotes in messages", () => {
  const [diagnostic] = parseDiagnostics('[{"line":1,"column":1,"message":"bad \\"x\\""}]');
  assert.equal(diagnostic.message, 'bad "x"');
});

test("rejects output that is not JSON", () => {
  assert.throws(() => parseDiagnostics("terryc: cannot read x.try"));
});

test("rejects JSON that is not a diagnostic list", () => {
  assert.throws(() => parseDiagnostics('{"line":1}'));
  assert.throws(() => parseDiagnostics('[{"line":"1","column":1,"message":"m"}]'));
  assert.throws(() => parseDiagnostics('[{"line":1,"column":1}]'));
});
