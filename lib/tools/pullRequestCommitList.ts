import { githubList } from "./githubList.ts";

/**
 * Lists the commits of a pull request, with the GitHub API, which gives at most 250 of them.
 *
 * @param number The number of the pull request.
 * @returns A promise of the commit hashes, oldest first.
 * @throws If the request fails, or if the pull request has more than 250 commits.
 */
export async function pullRequestCommitList(number: number): Promise<string[]> {
  const commits = await githubList<{ sha: string }>(`/pulls/${number}/commits`);
  if (commits.length >= 250) {
    throw new Error(
      `Pull request #${number} has 250 commits or more, the most that GitHub lists, so the pull requests it carries cannot all be found.`,
    );
  }
  return commits.map(({ sha }) => sha);
}
