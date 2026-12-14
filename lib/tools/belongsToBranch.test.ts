import { expect, test } from "vitest";

import { belongsToBranch } from "./belongsToBranch.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

const main = { distTag: "latest", name: "main" };
const candidate = parsePrereleaseBranch("2.0.0-rc") ?? main;

test.each([
  { branch: main, ref: "main" },
  { branch: candidate, ref: "2.0.0-rc" },
  { branch: candidate, ref: "2.0.0-beta" },
  { branch: candidate, ref: "2.0.0-alpha" },
])("counts $ref as merged into $branch.name", ({ branch, ref }) => {
  expect(belongsToBranch(ref, branch)).toBe(true);
});

test.each([
  { branch: main, ref: "2.0.0-beta" },
  { branch: candidate, ref: "main" },
  { branch: candidate, ref: "3.0.0-rc" },
  { branch: candidate, ref: "1.x" },
])("does not count $ref as merged into $branch.name", ({ branch, ref }) => {
  expect(belongsToBranch(ref, branch)).toBe(false);
});
