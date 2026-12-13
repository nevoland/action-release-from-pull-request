import { expect, test } from "vitest";

import { extractReleaseNotes } from "./extractReleaseNotes.ts";

test("extracts the section up to the next level 1 heading", () => {
  expect(
    extractReleaseNotes(
      "References issue #1.\n\n# Release notes\n\nAdds `add`.\n\n## Usage\n\nCall it.\n\n# Tests\n\nUnit tests.",
    ),
  ).toBe("Adds `add`.\n\n## Usage\n\nCall it.");
});

test("extracts the section up to the end of the description", () => {
  expect(extractReleaseNotes("# Release notes\nAdds `add`.\n")).toBe(
    "Adds `add`.",
  );
});

test("handles Windows line endings", () => {
  expect(
    extractReleaseNotes("# Release notes\r\n\r\nLine 1\r\nLine 2\r\n# Next"),
  ).toBe("Line 1\nLine 2");
});

test("matches the heading regardless of case, spacing and closing hashes", () => {
  expect(extractReleaseNotes("  #   release  NOTES ##\nNotes")).toBe("Notes");
});

test("ignores headings inside fenced code blocks", () => {
  const notes =
    "Run:\n\n```sh\n# Install\nnpm install\n```\n\n~~~\n# Release notes\n~~~";
  expect(
    extractReleaseNotes(
      `~~~\n# Release notes\n~~~\n# Release notes\n${notes}\n# Next`,
    ),
  ).toBe(notes);
});

test("removes HTML comments", () => {
  expect(
    extractReleaseNotes(
      "# Release notes\n<!-- Describe the change.\n# Not a heading -->\nAdds `add`.",
    ),
  ).toBe("Adds `add`.");
});

test("returns an empty string when the section only holds comments", () => {
  expect(
    extractReleaseNotes("# Release notes\n\n<!-- Describe the change. -->\n"),
  ).toBe("");
});

test.each([
  null,
  undefined,
  "",
  "## Release notes\nNotes",
  "#Release notes\nNotes",
  "    # Release notes\nNotes",
])("returns an empty string when the section is missing from %j", (body) => {
  expect(extractReleaseNotes(body)).toBe("");
});
