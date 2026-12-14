import { expect, test } from "vitest";

import { bumpVersion } from "./bumpVersion.ts";

test.each([
  ["1.4.3", "major", "2.0.0"],
  ["1.4.3", "minor", "1.5.0"],
  ["1.4.3", "patch", "1.4.4"],
  ["0.0.0", "patch", "0.0.1"],
] as const)("bumps %s by a %s change to %s", (version, bump, bumped) => {
  expect(bumpVersion(version, bump)).toBe(bumped);
});

test("rejects a prerelease", () => {
  expect(() => bumpVersion("2.0.0-beta.1", "patch")).toThrow(
    '"2.0.0-beta.1" is not a version of the form X.Y.Z.',
  );
});
