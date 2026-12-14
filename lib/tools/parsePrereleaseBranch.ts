import { CHANNEL_LIST } from "../constants.ts";
import type { Channel, PrereleaseBranch } from "../types.ts";
import { versionLevel } from "./versionLevel.ts";

/**
 * Determines how a prerelease branch, named after the version it prepares and its channel, such as `2.0.0-beta`, releases.
 *
 * @param name The branch name.
 * @returns The channel as npm dist-tag, the prepared version and channel, and the major and minor versions its changes are limited to, or `undefined` if the branch is not a prerelease branch.
 */
export function parsePrereleaseBranch(
  name: string,
): PrereleaseBranch | undefined {
  const groups =
    /^(?<version>(?<major>0|[1-9]\d*)\.(?<minor>0|[1-9]\d*)\.(?:0|[1-9]\d*))-(?<channel>[a-z]+)$/.exec(
      name,
    )?.groups;
  const channel = groups?.channel as Channel | undefined;
  const version = groups?.version;
  if (
    channel === undefined ||
    version === undefined ||
    !CHANNEL_LIST.includes(channel)
  ) {
    return undefined;
  }
  const level = versionLevel(version);
  return {
    distTag: channel,
    major: level === "major" ? undefined : Number(groups?.major),
    minor: level === "patch" ? Number(groups?.minor) : undefined,
    name,
    prerelease: { channel, version },
  };
}
