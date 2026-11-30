import assert from "node:assert/strict";
import { test } from "node:test";
import { languageById, languageOfFile } from "../src/languages";

test("languages are found by id", () => {
  assert.equal(languageById("terry")?.compiler, "terryc");
  assert.equal(languageById("truman")?.setting, "trumanPath");
  assert.equal(languageById("plaintext"), undefined);
});

test("languages are found by file extension", () => {
  assert.equal(languageOfFile("/a/b/hello.try")?.id, "terry");
  assert.equal(languageOfFile("/a/b/hello.tru")?.id, "truman");
  assert.equal(languageOfFile("/a/b/hello.ter"), undefined);
});
