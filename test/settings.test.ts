import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const manifest = JSON.parse(readFileSync(join(__dirname, "..", "package.json"), "utf8"));

test("executable paths can only be set per machine, never by a workspace", () => {
  const properties = manifest.contributes.configuration.properties;
  for (const setting of ["terrycPath", "trumanPath", "taylorPath"]) {
    assert.equal(properties[`ternaryClub.${setting}`].scope, "machine", setting);
  }
});
