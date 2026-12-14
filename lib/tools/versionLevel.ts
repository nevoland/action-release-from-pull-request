import type { Bump } from "../types.ts";
import { parseVersion } from "./parseVersion.ts";

/**
 * Determines the version bump that leads to a version.
 *
 * @param version The version, of the form `X.Y.Z`.
 * @returns `"major"` for `X.0.0`, `"minor"` for `X.Y.0`, otherwise `"patch"`.
 * @throws If the version is not of the form `X.Y.Z`.
 */
export function versionLevel(version: string): Bump {
  const [, minor, patch] = parseVersion(version);
  return patch > 0 ? "patch" : minor > 0 ? "minor" : "major";
}
