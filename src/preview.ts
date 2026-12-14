import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Event } from "#lib";
import {
  previewAction,
  previewComment,
  previewVersion,
  publishedVersionList,
  report,
  writeOutputs,
} from "#lib";

/**
 * Computes the preview that a `pull_request` event publishes or stops, sets the outputs that the next steps of the action use, and reports it in the job summary.
 *
 * @param event The pull_request event.
 * @param pullRequest The pull request of the event.
 */
export async function preview(
  event: Event,
  pullRequest: NonNullable<Event["pull_request"]>,
): Promise<void> {
  const action = previewAction(event);
  if (action === undefined) {
    report(
      "### No preview\n\nThis event neither publishes nor stops a preview.",
    );
    return;
  }
  const { name } = JSON.parse(readFileSync("package.json", "utf8")) as {
    name: string;
  };
  const distTag = `pr-${pullRequest.number}`;
  const commentFile = join(
    process.env.RUNNER_TEMP ?? tmpdir(),
    "preview-comment.md",
  );
  if (action === "stop") {
    writeFileSync(
      commentFile,
      previewComment({
        closed: event.action === "closed",
        distTag,
        state: "stopped",
      }),
    );
    writeOutputs({
      "comment-file": commentFile,
      "dist-tag": distTag,
      "package-name": name,
      preview: action,
    });
    report(
      `### Preview stopped\n\nRemoving the npm dist-tag \`${distTag}\` of ${name}.`,
    );
    return;
  }
  const version = previewVersion(
    pullRequest.number,
    await publishedVersionList(name),
  );
  writeFileSync(
    commentFile,
    previewComment({
      baseRef: pullRequest.base.ref,
      baseSha: pullRequest.base.sha,
      distTag,
      headSha: pullRequest.head.sha,
      name,
      state: "published",
      version,
    }),
  );
  writeOutputs({
    "comment-file": commentFile,
    "dist-tag": distTag,
    "package-name": name,
    preview: action,
    version,
  });
  report(
    `### Preview ${version}\n\nPublishing version ${version} of ${name}, with the npm dist-tag \`${distTag}\`.`,
  );
}
