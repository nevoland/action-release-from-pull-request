import type { MergedPullRequest } from "../types.ts";
import { commitPullRequestList } from "./commitPullRequestList.ts";

/**
 * Lists the merged pull requests that brought some commits, with the GitHub API. It asks for ten commits at a time, since GitHub refuses too many concurrent requests.
 *
 * @param commits The commit hashes, oldest first.
 * @param counts Whether a pull request merged into a branch counts, from the name of the branch.
 * @returns A promise of the pull requests that count, without duplicates, in the order of their first commit.
 * @throws If a request fails.
 */
export async function mergedPullRequestList(
  commits: string[],
  counts: (ref: string) => boolean,
): Promise<MergedPullRequest[]> {
  const batches = Array.from(
    { length: Math.ceil(commits.length / 10) },
    (_, index) => commits.slice(index * 10, (index + 1) * 10),
  );
  const pullRequests = (
    await batches.reduce<Promise<MergedPullRequest[]>>(
      async (previous, batch) => [
        ...(await previous),
        ...(await Promise.all(batch.map(commitPullRequestList))).flat(),
      ],
      Promise.resolve([]),
    )
  ).filter(
    (pullRequest) =>
      pullRequest.merged_at != null && counts(pullRequest.base.ref),
  );
  return pullRequests.filter(
    (pullRequest, index) =>
      pullRequests.findIndex(({ number }) => number === pullRequest.number) ===
      index,
  );
}
