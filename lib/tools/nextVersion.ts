import type { Branch, Bump } from "../types.ts";
import { bumpVersion } from "./bumpVersion.ts";
import { parseVersion } from "./parseVersion.ts";

/**
 * Computes the version that follows a previous one.
 *
 * @param previous The previous version.
 * @param bump The version bump.
 * @param branch The branch that releases the version.
 * @returns The next version.
 * @throws If the next version is outside the range of a maintenance branch.
 */
export function nextVersion(
  previous: string,
  bump: Bump,
  branch: Branch,
): string {
  const next = bumpVersion(previous, bump);
  const [major, minor] = parseVersion(next);
  if (
    (branch.major !== undefined && major !== branch.major) ||
    (branch.minor !== undefined && minor !== branch.minor)
  ) {
    throw new Error(
      `Branch ${branch.name} only releases versions ${branch.name}, but a ${bump} change from ${previous} gives ${next}.`,
    );
  }
  return next;
}
