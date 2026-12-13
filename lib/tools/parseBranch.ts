import type { Branch } from "../types.ts";

/**
 * Determines how a branch releases.
 *
 * @param name The branch name.
 * @param defaultBranch The name of the default branch of the repository.
 * @returns The npm dist-tag of the branch and, for a maintenance branch named like `1.x` or `1.2.x`, the major and minor versions it is limited to, or `undefined` if the branch does not release.
 */
export function parseBranch(
  name: string,
  defaultBranch: string,
): Branch | undefined {
  if (name === defaultBranch) {
    return { distTag: "latest", name };
  }
  const match = /^(?<major>\d+)\.(?:(?<minor>\d+)\.)?x$/.exec(name);
  const major = match?.groups?.major;
  if (major === undefined) {
    return undefined;
  }
  const minor = match?.groups?.minor;
  return {
    distTag: `release-${name}`,
    major: Number(major),
    minor: minor === undefined ? undefined : Number(minor),
    name,
  };
}
