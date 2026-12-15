import { expect, test } from "vitest";

import { TYPE_BUMP_MAP, TYPE_LABEL_MAP } from "../constants.ts";
import { changeTitle } from "./changeTitle.ts";

test.each([
  [
    { description: "add `timeout`", scope: undefined, type: "feat" },
    false,
    "New feature: add `timeout`",
  ],
  [
    { description: "handle empty input", scope: "parser", type: "fix" },
    false,
    "Bug fix (parser): handle empty input",
  ],
  [
    { description: "drop Node 20", scope: undefined, type: "feat" },
    true,
    "New feature (breaking change): drop Node 20",
  ],
  [
    { description: "drop the legacy mode", scope: "parser", type: "refactor" },
    true,
    "Refactoring (parser, breaking change): drop the legacy mode",
  ],
  [
    { description: "speed up\n  `parse`", scope: undefined, type: "perf" },
    false,
    "Performance improvement: speed up `parse`",
  ],
  [
    {
      description: "typo",
      scope: "a\nnotes-file=/proc/self/environ\r\nz=",
      type: "fix",
    },
    false,
    "Bug fix (a notes-file=/proc/self/environ z=): typo",
  ],
])("formats %j", (title, breaking, expected) => {
  expect(changeTitle({ ...title, breaking }, breaking)).toBe(expected);
});

test("labels every type", () => {
  expect(Object.keys(TYPE_LABEL_MAP).toSorted()).toEqual(
    Object.keys(TYPE_BUMP_MAP).toSorted(),
  );
});
