import { expect, test } from "vitest";

import { latestReleaseTag } from "./latestReleaseTag.ts";

test("finds the highest stable or prerelease tag", () => {
  expect(
    latestReleaseTag([
      "v1.4.3",
      "v2.0.0-beta.2",
      "v2.0.0-beta.10",
      "v2.0.0-alpha.12",
      "v2",
      "v9.0.0-next.1",
    ]),
  ).toBe("v2.0.0-beta.10");
});

test("prefers a stable version over its prereleases", () => {
  expect(latestReleaseTag(["v2.0.0-rc.3", "v2.0.0", "v1.4.3"])).toBe("v2.0.0");
});

test("finds nothing without version tags", () => {
  expect(latestReleaseTag(["v1", "release"])).toBeUndefined();
});
