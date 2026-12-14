import { CHANNEL_LIST } from "../constants.ts";
import { compareVersions } from "./compareVersions.ts";

/**
 * Finds the tag of the highest version among tags of the form `vX.Y.Z` and `vX.Y.Z-channel.N`, ignoring other tags.
 *
 * @param tags The tag names.
 * @returns The tag of the highest version, or `undefined` if there is none.
 */
export function latestReleaseTag(tags: string[]): string | undefined {
  const pattern = new RegExp(
    `^v\\d+\\.\\d+\\.\\d+(?:-(?:${CHANNEL_LIST.join("|")})\\.\\d+)?$`,
  );
  return tags
    .filter((tag) => pattern.test(tag))
    .reduce<string | undefined>(
      (latest, tag) =>
        latest === undefined ||
        compareVersions(tag.slice(1), latest.slice(1)) > 0
          ? tag
          : latest,
      undefined,
    );
}
