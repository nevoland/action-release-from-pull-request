import { expect, test } from "vitest";

import { analyzePullRequest } from "./analyzePullRequest.ts";

test("returns the bump and notes", () => {
  expect(
    analyzePullRequest({
      body: "# Release notes\n\nAdds `add`.",
      number: 4,
      title: "feat: Add `add`",
    }),
  ).toEqual({ bump: "minor", notes: "Adds `add`.", number: 4 });
});

test("accepts a change that does not release without notes", () => {
  expect(
    analyzePullRequest({ body: null, number: 5, title: "docs: Fix typo" }),
  ).toEqual({ bump: undefined, notes: "", number: 5 });
});

test("rejects an invalid title", () => {
  expect(() =>
    analyzePullRequest({ body: null, number: 6, title: "Fix typo" }),
  ).toThrow('The title of pull request #6, "Fix typo", must follow');
});

test("rejects a releasing change without notes", () => {
  expect(() =>
    analyzePullRequest({
      body: "# Release notes\n\n<!-- Describe the change. -->",
      number: 7,
      title: "fix: Handle empty input",
    }),
  ).toThrow(
    'Pull request #7 releases a patch version, so its description needs a "# Release notes" section',
  );
});
