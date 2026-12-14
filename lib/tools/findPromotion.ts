import type { Branch, MergedPullRequest, PrereleaseBranch } from "../types.ts";
import { belongsToBranch } from "./belongsToBranch.ts";
import { parsePrereleaseBranch } from "./parsePrereleaseBranch.ts";

/**
 * Finds the prerelease branch that pull requests merged into a branch promote, when one of them comes from a prerelease branch of the repository and targets a branch that releases stable versions. A pull request from a fork never promotes, whatever the name of its branch.
 *
 * @param pullRequests The pull requests, which may include the pull requests that a promotion carries.
 * @param branch The branch that releases.
 * @returns The promoted prerelease branch, or `undefined` if no pull request promotes one.
 * @throws If the pull requests promote several versions.
 */
export function findPromotion(
  pullRequests: Pick<MergedPullRequest, "base" | "head">[],
  branch: Branch,
): PrereleaseBranch | undefined {
  if (branch.prerelease !== undefined) {
    return undefined;
  }
  const promoted = pullRequests
    .filter(
      ({ base, head }) =>
        head.repo?.full_name === base.repo.full_name &&
        belongsToBranch(base.ref, branch),
    )
    .map(({ head }) => parsePrereleaseBranch(head.ref))
    .filter((prerelease) => prerelease !== undefined);
  const versions = [
    ...new Set(promoted.map(({ prerelease }) => prerelease.version)),
  ];
  if (versions.length > 1) {
    throw new Error(
      `The pull requests merged into ${branch.name} since its previous release promote several versions, ${versions.join(" and ")}, but a release has a single version.`,
    );
  }
  return promoted[0];
}
