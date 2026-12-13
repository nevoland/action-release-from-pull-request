/**
 * Parses a version of the form `X.Y.Z`.
 *
 * @param version The version.
 * @returns The major, minor and patch numbers.
 * @throws If the version is not of the form `X.Y.Z`, such as a prerelease.
 */
export function parseVersion(version: string): [number, number, number] {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (match == null) {
    throw new Error(`"${version}" is not a version of the form X.Y.Z.`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}
