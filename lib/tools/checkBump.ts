import type { Branch, Bump } from "../types.ts";

/**
 * Checks that a branch can release a version bump, without knowing its previous version.
 *
 * @param bump The version bump.
 * @param branch The branch that releases the version.
 * @throws If the bump leaves the range of a maintenance branch.
 */
export function checkBump(bump: Bump, branch: Branch): void {
  if (
    (bump === "major" && branch.major !== undefined) ||
    (bump === "minor" && branch.minor !== undefined)
  ) {
    throw new Error(
      `Branch ${branch.name} only releases versions ${branch.name}, so it cannot release a ${bump} change.`,
    );
  }
}
