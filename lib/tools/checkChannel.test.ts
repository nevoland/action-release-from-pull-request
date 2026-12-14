import { expect, test } from "vitest";

import { checkChannel } from "./checkChannel.ts";
import { parseBranch } from "./parseBranch.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

function branches(...names: string[]) {
  return names
    .map((name) => parseBranch(name, "main"))
    .filter((branch) => branch !== undefined);
}

function prerelease(name: string) {
  const branch = parsePrereleaseBranch(name);
  if (branch === undefined) {
    throw new Error(`${name} is not a prerelease branch.`);
  }
  return branch;
}

const beta = prerelease("2.0.0-beta");

test("accepts prerelease branches on different channels", () => {
  expect(() =>
    checkChannel(beta, branches("main", "2.0.0-beta", "3.0.0-alpha", "1.x")),
  ).not.toThrow();
});

test("accepts the other names of the same version", () => {
  expect(() =>
    checkChannel(beta, branches("2.0.0-beta", "2.0.0-rc")),
  ).not.toThrow();
});

test("rejects another version on the same channel", () => {
  expect(() =>
    checkChannel(beta, branches("2.0.0-beta", "3.0.0-beta")),
  ).toThrow(
    "Branch 3.0.0-beta already publishes on the npm dist-tag beta, so branch 2.0.0-beta cannot publish there too",
  );
});
