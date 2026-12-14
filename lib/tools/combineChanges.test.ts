import { expect, test } from "vitest";

import { combineChanges } from "./combineChanges.ts";

test("combines the releasing changes", () => {
  expect(
    combineChanges([
      { bump: "patch", notes: "Fixes `add`.", number: 1, title: "Bug fix: a" },
      { bump: undefined, notes: "", number: 2, title: "Documentation: b" },
      {
        bump: "minor",
        notes: "Adds `sub`.",
        number: 3,
        title: "New feature: c",
      },
      { bump: "patch", notes: "Fixes `sub`.", number: 4, title: "Bug fix: d" },
    ]),
  ).toEqual({
    bump: "minor",
    notes:
      "Fixes `add`.\n\n(#1)\n\nAdds `sub`.\n\n(#3)\n\nFixes `sub`.\n\n(#4)",
    title: "New feature: c, and 2 more changes",
  });
});

test("counts a single other releasing change", () => {
  expect(
    combineChanges([
      { bump: "patch", notes: "Fixes `add`.", number: 1, title: "Bug fix: a" },
      { bump: "patch", notes: "Fixes `sub`.", number: 2, title: "Bug fix: b" },
    ]).title,
  ).toBe("Bug fix: a, and 1 more change");
});

test("uses the title of a single releasing change", () => {
  expect(
    combineChanges([
      { bump: undefined, notes: "", number: 1, title: "Documentation: a" },
      {
        bump: "minor",
        notes: "Adds `sub`.",
        number: 2,
        title: "New feature: b",
      },
    ]).title,
  ).toBe("New feature: b");
});

test("returns no bump without releasing changes", () => {
  expect(
    combineChanges([
      { bump: undefined, notes: "", number: 2, title: "Documentation: a" },
    ]),
  ).toEqual({ bump: undefined, notes: "", title: "" });
});
