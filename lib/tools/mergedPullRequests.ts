import type { PullRequest } from "../types.ts";
import { commitPullRequests } from "./commitPullRequests.ts";
import { git } from "./git.ts";

/**
 * Lists the pull requests merged into a branch through a range of commits.
 *
 * @param range The `git rev-list` arguments that select the commits.
 * @param branch The name of the branch.
 * @returns The pull requests, without duplicates, in the order of their first commit.
 */
export async function mergedPullRequests(
  range: string[],
  branch: string,
): Promise<PullRequest[]> {
  const commits = await git("rev-list", "--reverse", ...range);
  const pullRequests = (await Promise.all(commits.map(commitPullRequests)))
    .flat()
    .filter(
      (pullRequest) =>
        pullRequest.merged_at != null && pullRequest.base.ref === branch,
    );
  return pullRequests.filter(
    (pullRequest, index) =>
      pullRequests.findIndex(({ number }) => number === pullRequest.number) ===
      index,
  );
}
