import type { PullRequest } from "./PullRequest.ts";

/**
 * Payload of the GitHub event that triggered the workflow.
 */
export type Event = {
  /**
   * Commit at the head of the branch before a push.
   */
  before?: string;
  /**
   * Pull request of a `pull_request` event.
   */
  pull_request?: PullRequest & { base: { ref: string } };
  /**
   * Repository of the workflow.
   */
  repository: { default_branch: string };
};
