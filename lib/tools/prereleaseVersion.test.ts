import { expect, test } from "vitest";

import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";
import { prereleaseVersion } from "./prereleaseVersion.ts";

function prerelease(name: string) {
  const branch = parsePrereleaseBranch(name);
  if (branch === undefined) {
    throw new Error(`${name} is not a prerelease branch.`);
  }
  return branch;
}

const tags = [
  "v1.4.3",
  "v2.0.0-alpha.4",
  "v2.0.0-beta.1",
  "v2.0.0-beta.2",
  "v2.0.0-beta.10",
  "v3.0.0-rc.1",
];

test("numbers the first prerelease of a channel 1", () => {
  expect(prereleaseVersion(prerelease("2.0.0-rc"), tags)).toBe("2.0.0-rc.1");
});

test("numbers a prerelease after the highest one of its channel", () => {
  expect(prereleaseVersion(prerelease("2.0.0-beta"), tags)).toBe(
    "2.0.0-beta.11",
  );
});

test("rejects a channel below a published one", () => {
  expect(() => prereleaseVersion(prerelease("2.0.0-alpha"), tags)).toThrow(
    "Version 2.0.0-beta.1 is already published, and the 2.0.0-alpha versions of branch 2.0.0-alpha would come before it: rename the branch to 2.0.0-beta.",
  );
});
