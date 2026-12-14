import { expect, test } from "vitest";

import { PREVIEW_LABEL } from "../constants.ts";
import { previewAction } from "./previewAction.ts";

function pullRequest(labels: string[], state: "closed" | "open" = "open") {
  return {
    base: { ref: "main", repo: { full_name: "owner/name" }, sha: "b" },
    body: null,
    head: { ref: "feature", repo: { full_name: "owner/name" }, sha: "h" },
    labels: labels.map((name) => ({ name })),
    number: 12,
    state,
    title: "feat: Add `add`",
  };
}

test.each(["opened", "reopened", "synchronize"])(
  "publishes on %s with the label",
  (action) => {
    expect(
      previewAction({ action, pull_request: pullRequest([PREVIEW_LABEL]) }),
    ).toBe("publish");
  },
);

test("publishes when the label is added", () => {
  expect(
    previewAction({
      action: "labeled",
      label: { name: PREVIEW_LABEL },
      pull_request: pullRequest([PREVIEW_LABEL]),
    }),
  ).toBe("publish");
});

test("stops when the label is removed", () => {
  expect(
    previewAction({
      action: "unlabeled",
      label: { name: PREVIEW_LABEL },
      pull_request: pullRequest([]),
    }),
  ).toBe("stop");
});

test("stops when the pull request with the label is closed", () => {
  expect(
    previewAction({
      action: "closed",
      pull_request: pullRequest([PREVIEW_LABEL], "closed"),
    }),
  ).toBe("stop");
});

test.each([
  { action: "labeled", label: { name: "bug" }, labels: [PREVIEW_LABEL] },
  { action: "unlabeled", label: { name: "bug" }, labels: [PREVIEW_LABEL] },
  { action: "synchronize", label: undefined, labels: ["bug"] },
  { action: "closed", label: undefined, labels: [] },
  { action: "edited", label: undefined, labels: [PREVIEW_LABEL] },
])(
  "does nothing on $action with labels $labels",
  ({ action, label, labels }) => {
    expect(
      previewAction({ action, label, pull_request: pullRequest(labels) }),
    ).toBeUndefined();
  },
);

test("does not publish when the label is added to a closed pull request", () => {
  expect(
    previewAction({
      action: "labeled",
      label: { name: PREVIEW_LABEL },
      pull_request: pullRequest([PREVIEW_LABEL], "closed"),
    }),
  ).toBeUndefined();
});
