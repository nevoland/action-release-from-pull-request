import { readFileSync } from "node:fs";

import type { Event } from "#lib";
import {
  PREVIEW_MARKER,
  escapeCommandData,
  upsertComment,
  variable,
} from "#lib";

/**
 * Creates or updates the preview comment of the pull request of the event, from the file that the preview mode wrote.
 */
async function comment(): Promise<void> {
  const event = JSON.parse(
    readFileSync(variable("GITHUB_EVENT_PATH"), "utf8"),
  ) as Event;
  if (event.pull_request === undefined) {
    throw new Error("The preview comment needs a pull_request event.");
  }
  await upsertComment(
    event.pull_request.number,
    readFileSync(variable("COMMENT_FILE"), "utf8"),
    PREVIEW_MARKER,
  );
}

try {
  await comment();
} catch (error) {
  console.error(
    `::error::${escapeCommandData(error instanceof Error ? error.message : String(error))}`,
  );
  process.exitCode = 1;
}
