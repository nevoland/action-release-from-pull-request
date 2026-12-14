import type { Bump } from "./Bump.ts";

/**
 * Change brought by a pull request.
 */
export type Change = {
  /**
   * Version bump of the change, or `undefined` if it does not release.
   */
  bump: Bump | undefined;
  /**
   * Release notes of the change.
   */
  notes: string;
  /**
   * Number of the pull request.
   */
  number: number;
  /**
   * Release title of the change, such as `New feature: add X`.
   */
  title: string;
};
