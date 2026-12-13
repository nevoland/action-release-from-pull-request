import { expect, test } from "vitest";

import { latestVersion } from "./latestVersion.ts";

test("returns the highest version tag", () => {
  expect(
    latestVersion(
      ["v1.10.0", "v1.9.3", "v2.0.0-beta.1", "v1", "release"],
      "0.0.0",
    ),
  ).toBe("1.10.0");
});

test("falls back without version tags", () => {
  expect(latestVersion(["v1", "v2.0.0-beta.1"], "0.0.0")).toBe("0.0.0");
});
