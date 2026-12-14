/**
 * Compares two versions of the form `X.Y.Z` or `X.Y.Z-prerelease`, by semantic versioning precedence.
 *
 * @param a The first version.
 * @param b The other version.
 * @returns A negative number if `a` is lower than `b`, a positive number if it is higher, or `0` if they are equal.
 * @throws If a version is not of the form `X.Y.Z` or `X.Y.Z-prerelease`.
 */
export function compareVersions(a: string, b: string): number {
  const left = versionParts(a);
  const right = versionParts(b);
  const core =
    left.core[0] - right.core[0] ||
    left.core[1] - right.core[1] ||
    left.core[2] - right.core[2];
  if (core !== 0 || left.prerelease === right.prerelease) {
    return core;
  }
  if (left.prerelease === undefined) {
    return 1;
  }
  if (right.prerelease === undefined) {
    return -1;
  }
  return compareIdentifiers(
    left.prerelease.split("."),
    right.prerelease.split("."),
  );
}

function versionParts(version: string): {
  core: [number, number, number];
  prerelease: string | undefined;
} {
  const match =
    /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(
      version,
    );
  if (match == null) {
    throw new Error(
      `"${version}" is not a version of the form X.Y.Z or X.Y.Z-prerelease.`,
    );
  }
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4],
  };
}

function compareIdentifiers(left: string[], right: string[]): number {
  return (
    left.reduce(
      (order, identifier, index) =>
        order !== 0 || index >= right.length
          ? order
          : compareIdentifier(identifier, right[index] ?? ""),
      0,
    ) || left.length - right.length
  );
}

function compareIdentifier(left: string, right: string): number {
  const leftNumeric = /^\d+$/.test(left);
  const rightNumeric = /^\d+$/.test(right);
  if (leftNumeric && rightNumeric) {
    return Number(left) - Number(right);
  }
  if (leftNumeric !== rightNumeric) {
    return leftNumeric ? -1 : 1;
  }
  return left < right ? -1 : left > right ? 1 : 0;
}
