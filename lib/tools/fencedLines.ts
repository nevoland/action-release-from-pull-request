/**
 * Tells which lines of a Markdown document belong to a fenced code block, fences included.
 *
 * @param lines The lines of the document.
 * @returns For each line, whether it belongs to a fenced code block.
 */
export function fencedLines(lines: string[]): boolean[] {
  return lines.reduce<{ fence: string | undefined; fenced: boolean[] }>(
    ({ fence, fenced }, line) => {
      const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (fence === undefined) {
        return { fence: marker?.[1], fenced: [...fenced, marker != null] };
      }
      const closes =
        marker?.[1] !== undefined &&
        marker[1][0] === fence[0] &&
        marker[1].length >= fence.length &&
        marker[2]?.trim() === "";
      return { fence: closes ? undefined : fence, fenced: [...fenced, true] };
    },
    { fence: undefined, fenced: [] },
  ).fenced;
}
