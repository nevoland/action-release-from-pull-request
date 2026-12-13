import type { Bump } from "../types.ts";

/**
 * Version bump of each conventional title type, `undefined` for types that do not release.
 */
export const TYPE_BUMP_MAP: Record<string, Bump | undefined> = {
  build: undefined,
  chore: undefined,
  ci: undefined,
  docs: undefined,
  feat: "minor",
  fix: "patch",
  perf: "patch",
  refactor: undefined,
  revert: undefined,
  style: undefined,
  test: undefined,
};
