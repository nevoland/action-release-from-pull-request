import type { Branch } from "../types.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

/**
 * Determines whether a pull request merged into a branch counts as merged into another one. A renamed prerelease branch keeps its old name in the pull requests merged into it, so all the prerelease branches of a version count as one.
 *
 * @param ref The name of the branch the pull request was merged into.
 * @param branch The branch that releases.
 * @returns `true` if the names are the same, or if both are prerelease branches of the same version.
 */
export function belongsToBranch(ref: string, branch: Branch): boolean {
  return (
    ref === branch.name ||
    (branch.prerelease !== undefined &&
      parsePrereleaseBranch(ref)?.prerelease.version ===
        branch.prerelease.version)
  );
}
