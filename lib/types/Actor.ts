/**
 * Account that acts on GitHub, as returned by the GitHub GraphQL API.
 */
export type Actor = {
  /**
   * Type of the account, such as `User`, or `Bot` for a GitHub App.
   */
  __typename: string;
  /**
   * Login of the account, without the `[bot]` suffix for a GitHub App.
   */
  login: string;
};
