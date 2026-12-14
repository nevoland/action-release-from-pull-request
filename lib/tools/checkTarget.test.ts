import { expect, test } from "vitest";

import { checkTarget } from "./checkTarget.ts";
import { parseBranch } from "./parseBranch.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

function prerelease(name: string) {
  const branch = parsePrereleaseBranch(name);
  if (branch === undefined) {
    throw new Error(`${name} is not a prerelease branch.`);
  }
  return branch;
}

function branches(...names: string[]) {
  return names
    .map((name) => parseBranch(name, "main"))
    .filter((branch) => branch !== undefined);
}

const tags = ["v1.4.3", "v1.4.4", "v2.0.0-beta.1", "v1"];

test.each(["1.4.5-beta", "1.5.0-beta", "2.0.0-beta"])(
  "accepts %s after 1.4.4",
  (name) => {
    expect(() =>
      checkTarget(prerelease(name), tags, branches("main", name), "0.0.0"),
    ).not.toThrow();
  },
);

test("accepts the next major version of another prerelease branch", () => {
  expect(() =>
    checkTarget(
      prerelease("3.0.0-alpha"),
      tags,
      branches("main", "2.0.0-beta", "3.0.0-alpha"),
      "0.0.0",
    ),
  ).not.toThrow();
});

test("accepts the next major version once released", () => {
  expect(() =>
    checkTarget(
      prerelease("3.0.0-beta"),
      [...tags, "v2.0.0"],
      branches("main", "3.0.0-beta"),
      "0.0.0",
    ),
  ).not.toThrow();
});

test("starts from the fallback version without tags", () => {
  expect(() =>
    checkTarget(prerelease("1.0.0-beta"), [], branches("main"), "0.0.0"),
  ).not.toThrow();
});

test("rejects a released version", () => {
  expect(() =>
    checkTarget(
      prerelease("1.5.0-beta"),
      [...tags, "v1.5.0"],
      branches("main"),
      "0.0.0",
    ),
  ).toThrow(
    "Version 1.5.0 is already released, so branch 1.5.0-beta has nothing left to prepare",
  );
});

test("rejects a version that skips another one", () => {
  expect(() =>
    checkTarget(prerelease("3.0.0-beta"), tags, branches("main"), "0.0.0"),
  ).toThrow(
    "Branch 3.0.0-beta prepares version 3.0.0, which does not follow 1.4.4: rename it after 1.4.5, 1.5.0 or 2.0.0.",
  );
});
