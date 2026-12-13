import type { Branch, Bump } from "../types.ts";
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
  const [major, minor, patch] = parseVersion(previous);
  const next =
    bump === "major"
      ? [major + 1, 0, 0]
      : bump === "minor"
        ? [major, minor + 1, 0]
        : [major, minor, patch + 1];
  if (
    (branch.major !== undefined && next[0] !== branch.major) ||
    (branch.minor !== undefined && next[1] !== branch.minor)
  ) {
    throw new Error(
      `Branch ${branch.name} only releases versions ${branch.name}, but a ${bump} change from ${previous} gives ${next.join(".")}.`,
    );
  }
  return next.join(".");
}
