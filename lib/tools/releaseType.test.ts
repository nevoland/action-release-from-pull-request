import { expect, test } from "vitest";

import type { Title } from "../types.ts";
import { releaseType } from "./releaseType.ts";

const title = (type: string, breaking = false): Title => ({
  breaking,
  description: "Change",
  scope: undefined,
  type,
});

test.each([
  ["feat", "minor"],
  ["fix", "patch"],
  ["perf", "patch"],
  ["docs", undefined],
  ["chore", undefined],
] as const)("releases %s as %s", (type, expected) => {
  expect(releaseType(title(type), "Notes")).toBe(expected);
});

test("releases a breaking title as major", () => {
  expect(releaseType(title("docs", true), "")).toBe("major");
});

test.each(["BREAKING CHANGE: Rename", "Note the BREAKING-CHANGE below"])(
  "releases notes containing %j as major",
  (notes) => {
    expect(releaseType(title("fix"), notes)).toBe("major");
  },
);

test("ignores a lowercase breaking change mention", () => {
  expect(releaseType(title("fix"), "No breaking change")).toBe("patch");
});
