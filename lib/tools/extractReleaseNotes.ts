import { fencedLines } from "./fencedLines.ts";
import { headingText } from "./headingText.ts";

/**
 * Extracts the content of the `# Release notes` section of a pull request description, up to the next level 1 heading. HTML comments are removed, and headings inside fenced code blocks are ignored.
 *
 * @param body The pull request description.
 * @returns The trimmed section content, or an empty string if the section is missing.
 */
export function extractReleaseNotes(body: string | null | undefined): string {
  const lines = (body ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n");
  const fenced = fencedLines(lines);
  const isTitle = (line: string, index: number) =>
    !fenced[index] && /^ {0,3}#(?:[ \t]|$)/.test(line);
  const start = lines.findIndex(
    (line, index) =>
      isTitle(line, index) && headingText(line) === "release notes",
  );
  if (start === -1) {
    return "";
  }
  const end = lines.findIndex(
    (line, index) => index > start && isTitle(line, index),
  );
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join("\n")
    .trim();
}
