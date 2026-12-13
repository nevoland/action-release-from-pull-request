import { expect, test } from "vitest";

import { nextVersion } from "./nextVersion.ts";

const main = { distTag: "latest", name: "main" };

test.each([
  ["major", "2.0.0"],
  ["minor", "1.3.0"],
  ["patch", "1.2.4"],
] as const)("applies a %s bump", (bump, expected) => {
  expect(nextVersion("1.2.3", bump, main)).toBe(expected);
});

test("releases a minor version from a major maintenance branch", () => {
  expect(
    nextVersion("1.2.3", "minor", {
      distTag: "release-1.x",
      major: 1,
      name: "1.x",
    }),
  ).toBe("1.3.0");
});

test("rejects a major version from a major maintenance branch", () => {
  expect(() =>
    nextVersion("1.2.3", "major", {
      distTag: "release-1.x",
      major: 1,
      name: "1.x",
    }),
  ).toThrow(
    "Branch 1.x only releases versions 1.x, but a major change from 1.2.3 gives 2.0.0.",
  );
});

test("rejects a minor version from a minor maintenance branch", () => {
  expect(() =>
    nextVersion("1.2.3", "minor", {
      distTag: "release-1.2.x",
      major: 1,
      minor: 2,
      name: "1.2.x",
    }),
  ).toThrow("gives 1.3.0");
});

test("rejects a maintenance branch created from another line", () => {
  expect(() =>
    nextVersion("0.9.0", "patch", {
      distTag: "release-1.x",
      major: 1,
      name: "1.x",
    }),
  ).toThrow("gives 0.9.1");
});

test("rejects an invalid previous version", () => {
  expect(() => nextVersion("1.0.0-development", "patch", main)).toThrow(
    '"1.0.0-development" is not a version of the form X.Y.Z.',
  );
});
