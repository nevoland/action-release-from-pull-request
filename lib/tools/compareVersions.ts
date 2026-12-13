import { parseVersion } from "./parseVersion.ts";

/**
 * Compares two versions of the form `X.Y.Z`.
 *
 * @param a The first version.
 * @param b The other version.
 * @returns A negative number if `a` is lower than `b`, a positive number if it is higher, or `0` if they are equal.
 */
export function compareVersions(a: string, b: string): number {
  const left = parseVersion(a);
  const right = parseVersion(b);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}
