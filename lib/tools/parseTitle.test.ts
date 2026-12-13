import { expect, test } from "vitest";

import { parseTitle } from "./parseTitle.ts";

test.each([
  ["feat: Add a feature", { breaking: false, type: "feat" }],
  ["fix(parser): Handle empty input", { breaking: false, type: "fix" }],
  ["perf!: Drop the cache", { breaking: true, type: "perf" }],
  ["refactor(core)!: Rename options", { breaking: true, type: "refactor" }],
  ["  docs: Update the guide  ", { breaking: false, type: "docs" }],
])("parses %j", (title, expected) => {
  expect(parseTitle(title)).toEqual(expected);
});

test.each([
  "Add a feature",
  "feature: Add a feature",
  "Feat: Add a feature",
  "feat:Add a feature",
  "feat: ",
  "feat(): Add a feature",
  "feat!(scope): Add a feature",
])("rejects %j", (title) => {
  expect(parseTitle(title)).toBeUndefined();
});
