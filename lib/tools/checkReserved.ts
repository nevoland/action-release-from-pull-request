import type { Branch } from "../types.ts";
import { bumpVersion } from "./bumpVersion.ts";
import { compareVersions } from "./compareVersions.ts";
import { versionLevel } from "./versionLevel.ts";

/**
 * Checks that a branch does not release a version that a prerelease branch prepares, or a higher one, which would leave the prerelease branch with nothing to release.
 *
 * @param previous The previous version of the branch.
 * @param version The version the branch would release.
 * @param branch The branch that releases.
 * @param branches The branches of the repository.
 * @param promoted The version of the prerelease branch that the release promotes, if any, which it may release.
 * @throws If a prerelease branch prepares a version above the previous one, and up to the released one.
 */
export function checkReserved(
  previous: string,
  version: string,
  branch: Branch,
  branches: Branch[],
  promoted?: string,
): void {
  const reserved = branches.find(
    ({ prerelease }) =>
      prerelease !== undefined &&
      prerelease.version !== promoted &&
      compareVersions(previous, prerelease.version) < 0 &&
      compareVersions(prerelease.version, version) <= 0,
  );
  if (reserved?.prerelease !== undefined) {
    const { channel, version: prepared } = reserved.prerelease;
    throw new Error(
      `Branch ${reserved.name} prepares version ${prepared}, so ${branch.name} cannot release ${version} before it. Retarget the pull request to ${reserved.name}, or, to release ${version} from ${branch.name} now, first rename ${reserved.name} to ${bumpVersion(version, versionLevel(prepared))}-${channel}, then merge ${branch.name} into it.`,
    );
  }
}
