import type { Branch, Event } from "#lib";
import {
  analyzePullRequest,
  carriedBy,
  checkBump,
  checkChannel,
  checkPromotion,
  checkReserved,
  checkTarget,
  combineChanges,
  findPromotion,
  isPrereleaseBranch,
  latestVersion,
  mergedPullRequestList,
  nextVersion,
  prereleaseBranchList,
  prereleaseVersion,
  pullRequestCommitList,
  rangeTagList,
  remotePackageVersion,
  remoteRefList,
  report,
} from "#lib";

/**
 * Checks the title and release notes of a pull request, and what merging it into its base branch releases, then reports it in the job summary.
 *
 * @param pullRequest The pull request of the event.
 * @param branch The base branch of the pull request.
 * @throws If merging the pull request cannot release.
 */
export async function check(
  pullRequest: NonNullable<Event["pull_request"]>,
  branch: Branch,
): Promise<void> {
  const [branchNames, tags, packageVersion] = await Promise.all([
    remoteRefList("heads"),
    remoteRefList("tags", "v"),
    remotePackageVersion(pullRequest.base.sha),
  ]);
  const branches = prereleaseBranchList(branchNames, tags);
  const previous = latestVersion(rangeTagList(tags, branch), packageVersion);
  const promoted = findPromotion([pullRequest], branch);
  const carried =
    promoted === undefined
      ? []
      : await mergedPullRequestList(
          await pullRequestCommitList(pullRequest.number),
          (ref) => carriedBy(ref, previous, promoted),
        );
  const { bump, notes, title } = combineChanges(
    [...carried, pullRequest].map(analyzePullRequest),
  );
  if (isPrereleaseBranch(branch)) {
    checkChannel(branch, branches);
    checkTarget(branch, tags, branches, packageVersion);
    const next = prereleaseVersion(branch, tags);
    if (bump === undefined) {
      report(
        "### No release\n\nMerging this pull request releases no new version.",
      );
      return;
    }
    checkBump(bump, branch);
    report(
      `### Prerelease\n\nMerging this pull request releases a prerelease of ${branch.prerelease.version} titled "${title}", with the npm dist-tag \`${branch.distTag}\`: ${next}, unless another one is released before.\n\n${notes}`,
    );
    return;
  }
  if (promoted !== undefined) {
    const { version } = promoted.prerelease;
    checkPromotion(previous, promoted, bump, branch);
    checkReserved(previous, version, branch, branches, version);
    report(
      `### Release ${version}\n\nMerging this pull request releases version ${version} titled "${title || version}", with the npm dist-tag \`${branch.distTag}\` and the pull requests merged into ${promoted.name}.\n\n${notes}`,
    );
    return;
  }
  if (bump === undefined) {
    report(
      "### No release\n\nMerging this pull request releases no new version.",
    );
    return;
  }
  checkBump(bump, branch);
  checkReserved(
    previous,
    nextVersion(previous, bump, branch),
    branch,
    branches,
  );
  report(
    `### Release\n\nMerging this pull request releases a ${bump} version titled "${title}", with the npm dist-tag \`${branch.distTag}\`.\n\n${notes}`,
  );
}
