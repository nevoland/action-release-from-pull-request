import type { PrereleaseBranch } from "../types.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

/**
 * Lists the prerelease branches that still prepare a version, among the branches of a repository. A branch whose version is released, such as a promoted branch that was kept, prepares nothing more, so it neither holds its channel nor reserves its version.
 *
 * @param names The branch names.
 * @param tags The tag names of the repository.
 * @returns The prerelease branches whose version has no `vX.Y.Z` tag.
 */
export function prereleaseBranchList(
  names: string[],
  tags: string[],
): PrereleaseBranch[] {
  return names
    .map((name) => parsePrereleaseBranch(name))
    .filter(
      (branch): branch is PrereleaseBranch =>
        branch !== undefined && !tags.includes(`v${branch.prerelease.version}`),
    );
}
