import { expect, test } from "vitest";

import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

test("uses the channel as npm dist-tag", () => {
  expect(parsePrereleaseBranch("3.0.0-alpha")).toEqual({
    distTag: "alpha",
    major: undefined,
    minor: undefined,
    name: "3.0.0-alpha",
    prerelease: { channel: "alpha", version: "3.0.0" },
  });
});

test.each(["main", "1.x", "1.2.x", "2.0.0", "2.0.0-preview", "2.0.0-Beta"])(
  "ignores %s",
  (name) => {
    expect(parsePrereleaseBranch(name)).toBeUndefined();
  },
);
