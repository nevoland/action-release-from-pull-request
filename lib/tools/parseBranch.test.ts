import { expect, test } from "vitest";

import { parseBranch } from "./parseBranch.ts";

test("releases the default branch as latest", () => {
  expect(parseBranch("main", "main")).toEqual({
    distTag: "latest",
    name: "main",
  });
});

test("releases a major maintenance branch", () => {
  expect(parseBranch("1.x", "main")).toEqual({
    distTag: "release-1.x",
    major: 1,
    minor: undefined,
    name: "1.x",
  });
});

test("releases a minor maintenance branch", () => {
  expect(parseBranch("1.2.x", "main")).toEqual({
    distTag: "release-1.2.x",
    major: 1,
    minor: 2,
    name: "1.2.x",
  });
});

test.each(["develop", "master", "v1.x", "1.2.3", "1.x.x"])(
  "does not release %s",
  (name) => {
    expect(parseBranch(name, "main")).toBeUndefined();
  },
);
