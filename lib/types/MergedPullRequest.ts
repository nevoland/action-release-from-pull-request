import type { PullRequest } from "./PullRequest.ts";

/**
 * Pull request associated with a commit, as returned by the GitHub API.
 */
export type MergedPullRequest = PullRequest & {
  /**
   * Branch the pull request targets, and its repository.
   */
  base: { ref: string; repo: { full_name: string } };
  /**
   * Branch the pull request comes from, and its repository, which is a fork for a pull request from a fork, or `null` if the fork is deleted.
   */
  head: { ref: string; repo: { full_name: string } | null };
  /**
   * Date the pull request was merged, or `null` if it is not merged.
   */
  merged_at: string | null;
  /**
   * Global identifier of the pull request in the GitHub GraphQL API.
   */
  node_id: string;
};
