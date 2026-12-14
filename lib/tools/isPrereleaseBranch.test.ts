import { expect, test } from "vitest";

import { isPrereleaseBranch } from "./isPrereleaseBranch.ts";
import { parseBranch } from "./parseBranch.ts";

test.each([
  ["2.0.0-beta", true],
  ["main", false],
  ["1.x", false],
  ["feature", false],
])("finds whether %s is a prerelease branch", (name, expected) => {
  expect(isPrereleaseBranch(parseBranch(name, "main"))).toBe(expected);
});
