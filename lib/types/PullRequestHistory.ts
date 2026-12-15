import type { Actor } from "./Actor.ts";

/**
 * Title, description, author, and merge and edit history of a pull request, as returned by the GitHub GraphQL API.
 */
export type PullRequestHistory = {
  /**
   * Account that opened the pull request, or `null` if the account is deleted.
   */
  author: Actor | null;
  /**
   * Description of the pull request, empty if it has none.
   */
  body: string;
  /**
   * Account that last edited the description, or `null` if it was never edited or the account is deleted.
   */
  editor: Actor | null;
  /**
   * Date of the last edit of the description, or `null` if it was never edited.
   */
  lastEditedAt: string | null;
  /**
   * Date the pull request was merged, or `null` if it is not merged.
   */
  mergedAt: string | null;
  /**
   * Number of the pull request.
   */
  number: number;
  /**
   * Last change of the title, with its date and the account that made it, `null` if the account is deleted.
   */
  timelineItems: {
    nodes: ({ actor: Actor | null; createdAt: string } | null)[];
  };
  /**
   * Title of the pull request.
   */
  title: string;
};
