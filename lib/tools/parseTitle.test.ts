import { expect, test } from "vitest";

import { parseTitle } from "./parseTitle.ts";

test.each([
  [
    "feat: Add a feature",
    {
      breaking: false,
      description: "Add a feature",
      scope: undefined,
      type: "feat",
    },
  ],
  [
    "fix(parser): Handle empty input",
    {
      breaking: false,
      description: "Handle empty input",
      scope: "parser",
      type: "fix",
    },
  ],
  [
    "perf!: Drop the cache",
    {
      breaking: true,
      description: "Drop the cache",
      scope: undefined,
      type: "perf",
    },
  ],
  [
    "refactor(core)!: Rename options",
    {
      breaking: true,
      description: "Rename options",
      scope: "core",
      type: "refactor",
    },
  ],
  [
    "  docs: Update the guide  ",
    {
      breaking: false,
      description: "Update the guide",
      scope: undefined,
      type: "docs",
    },
  ],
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
