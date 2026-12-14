import type { MergedPullRequest } from "../types.ts";
import { github } from "./github.ts";

/**
 * Lists the pull requests associated with a commit, with the GitHub API.
 *
 * @param sha The commit hash.
 * @returns The pull requests associated with the commit.
 * @throws If the request fails.
 */
export async function commitPullRequestList(
  sha: string,
): Promise<MergedPullRequest[]> {
  return (await github<MergedPullRequest[]>(`/commits/${sha}/pulls`)).data;
}
