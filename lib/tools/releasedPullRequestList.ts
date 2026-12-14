import type { Branch, MergedPullRequest } from "../types.ts";
import { belongsToBranch } from "./belongsToBranch.ts";
import { carriedBy } from "./carriedBy.ts";
import { findPromotion } from "./findPromotion.ts";
import { git } from "./git.ts";
import { mergedPullRequestList } from "./mergedPullRequestList.ts";
import { pullRequestCommitList } from "./pullRequestCommitList.ts";

/**
 * Lists the pull requests merged into a branch through a range of commits. A pull request that promotes a prerelease branch into a branch that releases stable versions is preceded by the pull requests it carries, whatever its merge method.
 *
 * @param range The `git rev-list` arguments that select the commits.
 * @param branch The branch.
 * @param previous The previous version of the branch.
 * @returns The pull requests, without duplicates, in the order of their first commit.
 */
export async function releasedPullRequestList(
  range: string[],
  branch: Branch,
  previous: string,
): Promise<MergedPullRequest[]> {
  const commits = await git("rev-list", "--reverse", ...range);
  const pullRequests = (
    await Promise.all(
      (
        await mergedPullRequestList(commits, (ref) =>
          belongsToBranch(ref, branch),
        )
      ).map(async (pullRequest) => {
        const promoted = findPromotion([pullRequest], branch);
        return promoted === undefined
          ? [pullRequest]
          : [
              ...(await mergedPullRequestList(
                await pullRequestCommitList(pullRequest.number),
                (ref) => carriedBy(ref, previous, promoted),
              )),
              pullRequest,
            ];
      }),
    )
  ).flat();
  return pullRequests.filter(
    (pullRequest, index) =>
      pullRequests.findIndex(({ number }) => number === pullRequest.number) ===
      index,
  );
}
