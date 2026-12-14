import type { Branch } from "./Branch.ts";

/**
 * Branch that prepares a version, named after it and its channel, such as `2.0.0-beta`.
 */
export type PrereleaseBranch = Branch & {
  prerelease: NonNullable<Branch["prerelease"]>;
};
