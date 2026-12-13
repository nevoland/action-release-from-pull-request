import { expect, test } from "vitest";

import { combineChanges } from "./combineChanges.ts";

test("combines the releasing changes", () => {
  expect(
    combineChanges([
      { bump: "patch", notes: "Fixes `add`.", number: 1 },
      { bump: undefined, notes: "", number: 2 },
      { bump: "minor", notes: "Adds `sub`.", number: 3 },
    ]),
  ).toEqual({
    bump: "minor",
    notes: "Fixes `add`.\n\n(#1)\n\nAdds `sub`.\n\n(#3)",
  });
});

test("returns no bump without releasing changes", () => {
  expect(combineChanges([{ bump: undefined, notes: "", number: 2 }])).toEqual({
    bump: undefined,
    notes: "",
  });
});
