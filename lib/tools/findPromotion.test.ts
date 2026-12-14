import { expect, test } from "vitest";

import { findPromotion } from "./findPromotion.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

const main = { distTag: "latest", name: "main" };

const repository = { full_name: "owner/name" };

function pullRequest(
  head: string,
  base: string,
  headRepository: { full_name: string } | null = repository,
) {
  return {
    base: { ref: base, repo: repository },
    head: { ref: head, repo: headRepository },
  };
}

test("finds the promoted prerelease branch", () => {
  expect(
    findPromotion(
      [
        pullRequest("fix-timeouts", "2.0.0-rc"),
        pullRequest("fix-input", "main"),
        pullRequest("2.0.0-rc", "main"),
      ],
      main,
    ),
  ).toEqual(parsePrereleaseBranch("2.0.0-rc"));
});

test("ignores the syncs between prerelease branches", () => {
  expect(
    findPromotion(
      [pullRequest("2.0.0-beta", "3.0.0-alpha")],
      parsePrereleaseBranch("3.0.0-alpha") ?? main,
    ),
  ).toBeUndefined();
});

test("ignores a pull request merged into another branch", () => {
  expect(
    findPromotion([pullRequest("2.0.0-beta", "1.x")], main),
  ).toBeUndefined();
});

test.each([{ full_name: "fork/name" }, null])(
  "ignores a branch of a fork named like a prerelease branch",
  (headRepository) => {
    expect(
      findPromotion([pullRequest("2.0.0-rc", "main", headRepository)], main),
    ).toBeUndefined();
  },
);

test("rejects several promoted versions", () => {
  expect(() =>
    findPromotion(
      [pullRequest("1.5.0-rc", "main"), pullRequest("2.0.0-rc", "main")],
      main,
    ),
  ).toThrow("promote several versions, 1.5.0 and 2.0.0");
});
