import { expect, test } from "vitest";

import { newReleaseUrl } from "./newReleaseUrl.ts";

test.each([
  "git@github.com:owner/name.git",
  "git@github.com:owner/name",
  "ssh://git@github.com/owner/name.git",
  "https://github.com/owner/name.git",
  "https://github.com/owner/name",
  "https://github.com/owner/name/",
  "https://token@github.com/owner/name.git",
])("links to the release page of %j", (remote) => {
  expect(newReleaseUrl(remote, "v1.2.3")).toBe(
    "https://github.com/owner/name/releases/new?tag=v1.2.3",
  );
});

test("keeps dots in the repository name", () => {
  expect(newReleaseUrl("git@github.com:owner/name.js.git", "v1.0.0")).toBe(
    "https://github.com/owner/name.js/releases/new?tag=v1.0.0",
  );
});

test.each([
  "git@gitlab.com:owner/name.git",
  "https://github.com.example.com/owner/name.git",
  "/path/to/remote.git",
])("returns nothing for %j", (remote) => {
  expect(newReleaseUrl(remote, "v1.2.3")).toBeUndefined();
});
