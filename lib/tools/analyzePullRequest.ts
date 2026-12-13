import { TYPE_BUMP_MAP } from "../constants.ts";
import type { Change, PullRequest } from "../types.ts";
import { extractReleaseNotes } from "./extractReleaseNotes.ts";
import { parseTitle } from "./parseTitle.ts";
import { releaseType } from "./releaseType.ts";

/**
 * Checks a pull request and determines its version bump and release notes.
 *
 * @param pullRequest The pull request.
 * @returns The version bump, the release notes and the number of the pull request.
 * @throws If the title does not follow the conventional format, or if a releasing change has no release notes.
 */
export function analyzePullRequest({
  body,
  number,
  title,
}: PullRequest): Change {
  const parsedTitle = parseTitle(title);
  if (parsedTitle === undefined) {
    throw new Error(
      `The title of pull request #${number}, "${title}", must follow the format "type(scope)!: description", where type is one of ${Object.keys(TYPE_BUMP_MAP).join(", ")}, the scope is optional, and "!" marks a breaking change.`,
    );
  }
  const notes = extractReleaseNotes(body);
  const bump = releaseType(parsedTitle, notes);
  if (bump !== undefined && notes === "") {
    throw new Error(
      `Pull request #${number} releases a ${bump} version, so its description needs a "# Release notes" section that describes the change for the users of the package.`,
    );
  }
  return { bump, notes, number };
}
