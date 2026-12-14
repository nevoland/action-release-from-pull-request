import { expect, test } from "vitest";

import { checkPromotion } from "./checkPromotion.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

const main = { distTag: "latest", name: "main" };

function prerelease(name: string) {
  const branch = parsePrereleaseBranch(name);
  if (branch === undefined) {
    throw new Error(`${name} is not a prerelease branch.`);
  }
  return branch;
}

test.each([
  ["1.4.3", "2.0.0-rc", "major"],
  ["1.5.0", "2.0.0-rc", "patch"],
  ["1.4.3", "1.5.0-rc", "minor"],
  ["1.4.3", "1.4.4-rc", undefined],
] as const)("promotes from %s to %s", (previous, name, bump) => {
  expect(() =>
    checkPromotion(previous, prerelease(name), bump, main),
  ).not.toThrow();
});

test("rejects a change above the prepared version", () => {
  expect(() =>
    checkPromotion("1.4.3", prerelease("1.5.0-rc"), "major", main),
  ).toThrow(
    "Branch 1.5.0-rc prepares version 1.5.0, but the pull requests released with it carry a major change.",
  );
});

test("rejects a version that skips another one", () => {
  expect(() =>
    checkPromotion("1.4.4", prerelease("3.0.0-rc"), "major", main),
  ).toThrow(
    "Merging 3.0.0-rc into main would release 3.0.0, which does not follow 1.4.4, the latest version of main: release 2.0.0 first.",
  );
});

test.each([
  ["1.6.0", "1.5.0-rc"],
  ["2.0.0", "2.0.0-rc"],
])(
  "rejects a version that the branch already reached at %s",
  (previous, name) => {
    expect(() =>
      checkPromotion(previous, prerelease(name), "minor", main),
    ).toThrow(`which is not above ${previous}, the latest version of main`);
  },
);

test("rejects a version outside the range of a maintenance branch", () => {
  expect(() =>
    checkPromotion("1.4.3", prerelease("2.0.0-rc"), "major", {
      distTag: "release-1.x",
      major: 1,
      name: "1.x",
    }),
  ).toThrow("Branch 1.x only releases versions 1.x");
});
