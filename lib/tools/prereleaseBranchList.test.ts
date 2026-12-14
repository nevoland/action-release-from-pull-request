import { expect, test } from "vitest";

import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";
import { prereleaseBranchList } from "./prereleaseBranchList.ts";

test("keeps the prerelease branches", () => {
  expect(
    prereleaseBranchList(
      ["main", "1.x", "2.0.0-beta", "3.0.0-alpha", "feature"],
      ["v1.4.3", "v2.0.0-beta.1"],
    ),
  ).toEqual([
    parsePrereleaseBranch("2.0.0-beta"),
    parsePrereleaseBranch("3.0.0-alpha"),
  ]);
});

test("leaves out the branches whose version is released", () => {
  expect(
    prereleaseBranchList(["2.0.0-rc", "3.0.0-rc"], ["v2.0.0-rc.1", "v2.0.0"]),
  ).toEqual([parsePrereleaseBranch("3.0.0-rc")]);
});
