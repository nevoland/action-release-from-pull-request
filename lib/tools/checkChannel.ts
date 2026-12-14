import type { Branch, PrereleaseBranch } from "../types.ts";

/**
 * Checks that no other prerelease branch publishes on the channel of a prerelease branch, since its npm dist-tag would switch between both versions.
 *
 * @param branch The prerelease branch.
 * @param branches The branches of the repository.
 * @throws If another prerelease branch, of another version, has the same channel.
 */
export function checkChannel(
  branch: PrereleaseBranch,
  branches: Branch[],
): void {
  const { channel, version } = branch.prerelease;
  const other = branches.find(
    ({ prerelease }) =>
      prerelease?.channel === channel && prerelease.version !== version,
  );
  if (other !== undefined) {
    throw new Error(
      `Branch ${other.name} already publishes on the npm dist-tag ${channel}, so branch ${branch.name} cannot publish there too: rename one of them to another channel among alpha, beta and rc.`,
    );
  }
}
