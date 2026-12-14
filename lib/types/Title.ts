/**
 * Parsed conventional pull request title.
 */
export type Title = {
  /**
   * Whether the title marks a breaking change with `!`.
   */
  breaking: boolean;
  /**
   * Description of the change, the text after `: `.
   */
  description: string;
  /**
   * Scope of the change, the text between parentheses, or `undefined` if the title has none.
   */
  scope: string | undefined;
  /**
   * Type of the change, such as `feat` or `fix`.
   */
  type: string;
};
