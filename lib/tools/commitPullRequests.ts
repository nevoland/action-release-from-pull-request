import type { MergedPullRequest } from "../types.ts";
import { variable } from "./variable.ts";

/**
 * Lists the pull requests associated with a commit, with the GitHub API.
 *
 * @param sha The commit hash.
 * @returns The pull requests associated with the commit.
 * @throws If the request fails.
 */
export async function commitPullRequests(
  sha: string,
): Promise<MergedPullRequest[]> {
  const response = await fetch(
    `${process.env.GITHUB_API_URL ?? "https://api.github.com"}/repos/${variable("GITHUB_REPOSITORY")}/commits/${sha}/pulls`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${variable("GITHUB_TOKEN")}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    },
  );
  if (!response.ok) {
    throw new Error(
      `Listing the pull requests of commit ${sha} failed with status ${response.status}: ${await response.text()}`,
    );
  }
  return (await response.json()) as MergedPullRequest[];
}
