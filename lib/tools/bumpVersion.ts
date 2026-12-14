import type { Bump } from "../types.ts";
import { parseVersion } from "./parseVersion.ts";

/**
 * Applies a version bump to a version.
 *
 * @param version The version, of the form `X.Y.Z`.
 * @param bump The version bump.
 * @returns The bumped version, such as `2.0.0` for a major bump of `1.4.3`.
 * @throws If the version is not of the form `X.Y.Z`.
 */
export function bumpVersion(version: string, bump: Bump): string {
  const [major, minor, patch] = parseVersion(version);
  return (
    bump === "major"
      ? [major + 1, 0, 0]
      : bump === "minor"
        ? [major, minor + 1, 0]
        : [major, minor, patch + 1]
  ).join(".");
}
