import type { PullRequest } from "./PullRequest.ts";

/**
 * Pull request associated with a commit, as returned by the GitHub API.
 */
export type MergedPullRequest = PullRequest & {
  /**
   * Branch the pull request targets.
   */
  base: { ref: string };
  /**
   * Date the pull request was merged, or `null` if it is not merged.
   */
  merged_at: string | null;
};
