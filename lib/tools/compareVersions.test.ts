import { expect, test } from "vitest";

import { compareVersions } from "./compareVersions.ts";

test.each([
  ["1.2.3", "1.2.4"],
  ["1.2.9", "1.10.0"],
  ["1.9.9", "2.0.0"],
  ["2.0.0-alpha.1", "2.0.0"],
  ["2.0.0-alpha.9", "2.0.0-beta.1"],
  ["2.0.0-beta.2", "2.0.0-beta.10"],
  ["2.0.0-beta.9", "2.0.0-rc.1"],
  ["2.0.0-rc.1", "2.0.0-rc.1.1"],
  ["2.0.0-1", "2.0.0-alpha"],
  ["1.9.0", "2.0.0-alpha.1"],
])("orders %s before %s", (lower, higher) => {
  expect(compareVersions(lower, higher)).toBeLessThan(0);
  expect(compareVersions(higher, lower)).toBeGreaterThan(0);
});

test.each(["1.2.3", "2.0.0-beta.1"])("finds %s equal to itself", (version) => {
  expect(compareVersions(version, version)).toBe(0);
});

test("rejects an invalid version", () => {
  expect(() => compareVersions("1.2", "1.2.3")).toThrow(
    '"1.2" is not a version of the form X.Y.Z or X.Y.Z-prerelease.',
  );
});
