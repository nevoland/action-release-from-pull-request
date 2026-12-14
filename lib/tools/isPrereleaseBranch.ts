import type { Branch, PrereleaseBranch } from "../types.ts";

/**
 * Determines whether a branch prepares a version.
 *
 * @param branch The branch.
 * @returns `true` if the branch is a prerelease branch, such as `2.0.0-beta`.
 */
export function isPrereleaseBranch(
  branch: Branch | undefined,
): branch is PrereleaseBranch {
  return branch?.prerelease !== undefined;
}
