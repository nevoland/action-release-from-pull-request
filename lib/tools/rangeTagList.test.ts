import { expect, test } from "vitest";

import { rangeTagList } from "./rangeTagList.ts";

const tags = ["v1.2.3", "v1.3.0", "v2.0.0", "v2.0.0-beta.1", "v1"];

test("keeps all versions for the default branch", () => {
  expect(rangeTagList(tags, { distTag: "latest", name: "main" })).toEqual([
    "v1.2.3",
    "v1.3.0",
    "v2.0.0",
  ]);
});

test("keeps the versions of a major maintenance branch", () => {
  expect(
    rangeTagList(tags, { distTag: "release-1.x", major: 1, name: "1.x" }),
  ).toEqual(["v1.2.3", "v1.3.0"]);
});

test("keeps the versions of a minor maintenance branch", () => {
  expect(
    rangeTagList(tags, {
      distTag: "release-1.2.x",
      major: 1,
      minor: 2,
      name: "1.2.x",
    }),
  ).toEqual(["v1.2.3"]);
});
