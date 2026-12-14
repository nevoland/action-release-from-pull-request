import { CHANNEL_LIST } from "../constants.ts";
import type { PrereleaseBranch } from "../types.ts";

/**
 * Computes the next prerelease of a prerelease branch, such as `2.0.0-beta.3` after the tag `v2.0.0-beta.2`.
 *
 * @param branch The prerelease branch.
 * @param tags The tag names of the repository.
 * @returns The prerelease version, numbered one more than the highest tag of its version and channel.
 * @throws If a prerelease of the version is already published on a higher channel, since the new one would come before it.
 */
export function prereleaseVersion(
  branch: PrereleaseBranch,
  tags: string[],
): string {
  const { channel, version } = branch.prerelease;
  const published = tags
    .map(
      (tag) =>
        /^v(?<version>\d+\.\d+\.\d+)-(?<channel>[a-z]+)\.(?<number>\d+)$/.exec(
          tag,
        )?.groups,
    )
    .filter((groups) => groups?.version === version)
    .map((groups) => ({
      channel: groups?.channel ?? "",
      number: Number(groups?.number),
    }));
  const higher = published.find(
    (prerelease) =>
      CHANNEL_LIST.indexOf(prerelease.channel as typeof channel) >
      CHANNEL_LIST.indexOf(channel),
  );
  if (higher !== undefined) {
    throw new Error(
      `Version ${version}-${higher.channel}.${higher.number} is already published, and the ${version}-${channel} versions of branch ${branch.name} would come before it: rename the branch to ${version}-${higher.channel}.`,
    );
  }
  const count = published
    .filter((prerelease) => prerelease.channel === channel)
    .reduce((highest, prerelease) => Math.max(highest, prerelease.number), 0);
  return `${version}-${channel}.${count + 1}`;
}
