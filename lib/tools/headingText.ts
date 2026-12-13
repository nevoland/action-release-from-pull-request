/**
 * Returns the normalized text of a Markdown level 1 heading line.
 *
 * @param line The heading line, such as `# Release notes`.
 * @returns The heading text in lower case, without its markers and with its spaces collapsed.
 */
export function headingText(line: string): string {
  return line
    .replace(/^ {0,3}#/, "")
    .replace(/[ \t]+#+[ \t]*$/, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}
