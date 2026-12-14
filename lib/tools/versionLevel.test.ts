import { expect, test } from "vitest";

import { versionLevel } from "./versionLevel.ts";

test.each([
  ["2.0.0", "major"],
  ["0.0.0", "major"],
  ["1.5.0", "minor"],
  ["1.4.4", "patch"],
  ["1.0.1", "patch"],
])("finds that %s is a %s version", (version, level) => {
  expect(versionLevel(version)).toBe(level);
});
