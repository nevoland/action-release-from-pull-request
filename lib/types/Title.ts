/**
 * Parsed conventional pull request title.
 */
export type Title = {
  /**
   * Whether the title marks a breaking change with `!`.
   */
  breaking: boolean;
  /**
   * Type of the change, such as `feat` or `fix`.
   */
  type: string;
};
