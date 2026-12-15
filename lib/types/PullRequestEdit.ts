/**
 * Edit of the title or of the description of a pull request.
 */
export type PullRequestEdit = {
  /**
   * Whether the bot that opened the pull request made the edit, such as Dependabot updating a pull request it opened.
   */
  byAuthorBot: boolean;
  /**
   * The edited field.
   */
  field: "description" | "title";
  /**
   * Login of the account that made the edit, or `undefined` if the account is deleted.
   */
  login: string | undefined;
  /**
   * Number of the pull request.
   */
  number: number;
};
