/**
 * Pull request, as returned by the GitHub API.
 */
export type PullRequest = {
  /**
   * Description of the pull request.
   */
  body: string | null;
  /**
   * Number of the pull request.
   */
  number: number;
  /**
   * Title of the pull request.
   */
  title: string;
};
