import { expect, test } from "vitest";

import { releaseType } from "./releaseType.ts";

test.each([
  ["feat", "minor"],
  ["fix", "patch"],
  ["perf", "patch"],
  ["docs", undefined],
  ["chore", undefined],
] as const)("releases %s as %s", (type, expected) => {
  expect(releaseType({ breaking: false, type }, "Notes")).toBe(expected);
});

test("releases a breaking title as major", () => {
  expect(releaseType({ breaking: true, type: "docs" }, "")).toBe("major");
});

test.each(["BREAKING CHANGE: Rename", "Note the BREAKING-CHANGE below"])(
  "releases notes containing %j as major",
  (notes) => {
    expect(releaseType({ breaking: false, type: "fix" }, notes)).toBe("major");
  },
);

test("ignores a lowercase breaking change mention", () => {
  expect(
    releaseType({ breaking: false, type: "fix" }, "No breaking change"),
  ).toBe("patch");
});
