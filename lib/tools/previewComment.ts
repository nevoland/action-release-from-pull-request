import { PREVIEW_LABEL, PREVIEW_MARKER } from "../constants.ts";

/**
 * Writes the comment that tells how to install the previews of a pull request, or that they stopped.
 *
 * @param preview The published preview, with its package name and version, its dist-tag, and the commits it is built from; or the stopped previews, with their dist-tag and whether the pull request is closed.
 * @returns The Markdown body of the comment, which starts with the preview marker.
 */
export function previewComment(
  preview:
    | {
        baseRef: string;
        baseSha: string;
        distTag: string;
        headSha: string;
        name: string;
        state: "published";
        version: string;
      }
    | { closed: boolean; distTag: string; state: "stopped" },
): string {
  if (preview.state === "stopped") {
    return `${PREVIEW_MARKER}
### Preview

Previews stopped, since ${preview.closed ? "the pull request is closed" : `the \`${PREVIEW_LABEL}\` label is removed`}: the npm dist-tag \`${preview.distTag}\` is removed, and each preview stays installable by its exact version.${preview.closed ? "" : ` Adding the label again publishes a new preview.`}
`;
  }
  return `${PREVIEW_MARKER}
### Preview

\`\`\`bash
npm install ${preview.name}@${preview.distTag}
\`\`\`

Version \`${preview.version}\` is built from commit ${preview.headSha.slice(0, 7)} of this pull request merged into \`${preview.baseRef}\` at ${preview.baseSha.slice(0, 7)}. Each push publishes a new preview while the \`${PREVIEW_LABEL}\` label is set.
`;
}
