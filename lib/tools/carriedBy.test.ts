import { expect, test } from "vitest";

import { carriedBy } from "./carriedBy.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

function prerelease(name: string) {
  const branch = parsePrereleaseBranch(name);
  if (branch === undefined) {
    throw new Error(`${name} is not a prerelease branch.`);
  }
  return branch;
}

const promoted = prerelease("2.0.0-rc");

test.each(["2.0.0-rc", "2.0.0-beta", "1.5.0-beta"])(
  "carries a pull request merged into %s",
  (ref) => {
    expect(carriedBy(ref, "1.4.4", promoted)).toBe(true);
  },
);

test.each(["main", "1.x", "3.0.0-alpha", "1.4.4-rc", "1.4.0-beta"])(
  "does not carry a pull request merged into %s",
  (ref) => {
    expect(carriedBy(ref, "1.4.4", promoted)).toBe(false);
  },
);
