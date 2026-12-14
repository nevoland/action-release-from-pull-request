import type { PullRequest } from "./PullRequest.ts";

/**
 * Payload of the GitHub event that triggered the workflow.
 */
export type Event = {
  /**
   * Activity of a `pull_request` event, such as `labeled` or `synchronize`.
   */
  action?: string;
  /**
   * Commit at the head of the branch before a push.
   */
  before?: string;
  /**
   * Label added or removed by a `labeled` or `unlabeled` event.
   */
  label?: { name: string };
  /**
   * Pull request of a `pull_request` event.
   */
  pull_request?: PullRequest & {
    base: { ref: string; repo: { full_name: string }; sha: string };
    head: { ref: string; repo: { full_name: string } | null; sha: string };
    labels: { name: string }[];
    state: "closed" | "open";
  };
  /**
   * Repository of the workflow.
   */
  repository: { default_branch: string };
};
