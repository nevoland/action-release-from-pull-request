import { BUMP_LIST } from "../constants.ts";
import type { Branch, Bump, PrereleaseBranch } from "../types.ts";
import { compareVersions } from "./compareVersions.ts";
import { nextVersion } from "./nextVersion.ts";
import { versionLevel } from "./versionLevel.ts";

/**
 * Checks that a branch can release the version that a promoted prerelease branch prepares.
 *
 * @param previous The previous version of the branch.
 * @param promoted The promoted prerelease branch.
 * @param bump The highest version bump of the released changes, if any.
 * @param branch The branch that releases.
 * @throws If the changes exceed the prepared version, or if the prepared version does not follow the previous version of the branch.
 */
export function checkPromotion(
  previous: string,
  promoted: PrereleaseBranch,
  bump: Bump | undefined,
  branch: Branch,
): void {
  const { version } = promoted.prerelease;
  const level = versionLevel(version);
  if (
    bump !== undefined &&
    BUMP_LIST.indexOf(bump) > BUMP_LIST.indexOf(level)
  ) {
    throw new Error(
      `Branch ${promoted.name} prepares version ${version}, but the pull requests released with it carry a ${bump} change.`,
    );
  }
  const next = nextVersion(previous, level, branch);
  if (next !== version) {
    throw new Error(
      compareVersions(version, previous) > 0
        ? `Merging ${promoted.name} into ${branch.name} would release ${version}, which does not follow ${previous}, the latest version of ${branch.name}: release ${next} first.`
        : `Merging ${promoted.name} into ${branch.name} would release ${version}, which is not above ${previous}, the latest version of ${branch.name}: rename ${promoted.name} after a later version.`,
    );
  }
}
