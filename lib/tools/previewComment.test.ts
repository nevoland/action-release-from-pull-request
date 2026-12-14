import { expect, test } from "vitest";

import { PREVIEW_MARKER } from "../constants.ts";
import { previewComment } from "./previewComment.ts";

test("tells how to install the published preview", () => {
  expect(
    previewComment({
      baseRef: "main",
      baseSha: "def5678901234",
      distTag: "pr-12",
      headSha: "abc1234567890",
      name: "@owner/package",
      state: "published",
      version: "0.0.0-pr.12.3",
    }),
  ).toBe(`${PREVIEW_MARKER}
### Preview

\`\`\`bash
npm install @owner/package@pr-12
\`\`\`

Version \`0.0.0-pr.12.3\` is built from commit abc1234 of this pull request merged into \`main\` at def5678. Each push publishes a new preview while the \`preview\` label is set.
`);
});

test("tells that removing the label stopped the previews", () => {
  expect(previewComment({ closed: false, distTag: "pr-12", state: "stopped" }))
    .toBe(`${PREVIEW_MARKER}
### Preview

Previews stopped, since the \`preview\` label is removed: the npm dist-tag \`pr-12\` is removed, and each preview stays installable by its exact version. Adding the label again publishes a new preview.
`);
});

test("tells that closing the pull request stopped the previews", () => {
  expect(
    previewComment({ closed: true, distTag: "pr-12", state: "stopped" }),
  ).toContain("Previews stopped, since the pull request is closed:");
});
