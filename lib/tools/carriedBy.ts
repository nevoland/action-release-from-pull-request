import type { PrereleaseBranch } from "../types.ts";
import { compareVersions } from "./compareVersions.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

/**
 * Determines whether a pull request merged into a branch is carried by the promotion of a prerelease branch: the branch is a prerelease branch of a version above the previous version of the branch that releases, and up to the promoted version. A renamed prerelease branch keeps its old names in the pull requests merged into it, even when the rename changed its version, as from `1.5.0-beta` to `2.0.0-beta`.
 *
 * @param ref The name of the branch the pull request was merged into.
 * @param previous The previous version of the branch that releases the promotion.
 * @param promoted The promoted prerelease branch.
 * @returns `true` if the promotion carries the pull request.
 */
export function carriedBy(
  ref: string,
  previous: string,
  promoted: PrereleaseBranch,
): boolean {
  const version = parsePrereleaseBranch(ref)?.prerelease.version;
  return (
    version !== undefined &&
    compareVersions(previous, version) < 0 &&
    compareVersions(version, promoted.prerelease.version) <= 0
  );
}
