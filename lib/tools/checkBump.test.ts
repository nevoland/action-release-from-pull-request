import { expect, test } from "vitest";

import { checkBump } from "./checkBump.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

const main = { distTag: "latest", name: "main" };
const major = { distTag: "release-1.x", major: 1, name: "1.x" };
const minor = { distTag: "release-1.2.x", major: 1, minor: 2, name: "1.2.x" };

test.each([
  { branch: main, bump: "major" },
  { branch: main, bump: "minor" },
  { branch: main, bump: "patch" },
  { branch: major, bump: "minor" },
  { branch: major, bump: "patch" },
  { branch: minor, bump: "patch" },
] as const)(
  "lets branch $branch.name release a $bump change",
  ({ branch, bump }) => {
    expect(() => checkBump(bump, branch)).not.toThrow();
  },
);

test.each([
  { branch: major, bump: "major" },
  { branch: minor, bump: "major" },
  { branch: minor, bump: "minor" },
] as const)(
  "prevents branch $branch.name from releasing a $bump change",
  ({ branch, bump }) => {
    expect(() => checkBump(bump, branch)).toThrow(
      `Branch ${branch.name} only releases versions ${branch.name}, so it cannot release a ${bump} change.`,
    );
  },
);

test.each([
  ["major", "1.5.0-beta"],
  ["major", "1.4.4-rc"],
  ["minor", "1.4.4-rc"],
] as const)("prevents a %s change into prerelease branch %s", (bump, name) => {
  const branch = parsePrereleaseBranch(name) ?? main;
  expect(() => checkBump(bump, branch)).toThrow(
    `Branch ${name} prepares version ${name.split("-")[0]}, so it cannot take a ${bump} change.`,
  );
});

test.each([
  ["2.0.0-beta", "major"],
  ["1.5.0-beta", "minor"],
  ["1.4.4-rc", "patch"],
] as const)("lets prerelease branch %s take a %s change", (name, bump) => {
  const branch = parsePrereleaseBranch(name) ?? main;
  expect(() => checkBump(bump, branch)).not.toThrow();
});
