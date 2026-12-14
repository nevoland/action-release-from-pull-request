import { expect, test } from "vitest";

import { previewVersion } from "./previewVersion.ts";

test("numbers the first preview 1", () => {
  expect(previewVersion(12, ["1.4.3", "0.0.0-pr.120.4"])).toBe("0.0.0-pr.12.1");
});

test("numbers a preview after the highest one of the pull request", () => {
  expect(
    previewVersion(12, [
      "0.0.0-pr.12.1",
      "0.0.0-pr.12.10",
      "0.0.0-pr.12.9",
      "0.0.0-pr.13.20",
    ]),
  ).toBe("0.0.0-pr.12.11");
});
