import { expect, test } from "vitest";

import { commitRange } from "./commitRange.ts";

test("selects the commits since the previous tag", () => {
  expect(commitRange("v1.2.3", "abc123")).toEqual(["v1.2.3..HEAD"]);
});

test("selects the commits of the push without a previous tag", () => {
  expect(commitRange(undefined, "abc123")).toEqual(["abc123..HEAD"]);
});

test.each([undefined, "0000000000000000000000000000000000000000"])(
  "selects the head commit without a previous tag nor a previous head %j",
  (before) => {
    expect(commitRange(undefined, before)).toEqual(["-1", "HEAD"]);
  },
);
