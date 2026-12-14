import type { Branch } from "../types.ts";

/**
 * Keeps the tags of the form `vX.Y.Z` within the range of a branch, such as `v1.*.*` for `1.x`.
 *
 * @param tags The tag names.
 * @param branch The branch.
 * @returns The tags of the versions that the branch may release.
 */
export function rangeTagList(tags: string[], branch: Branch): string[] {
  return tags.filter((tag) => {
    const match = /^v(\d+)\.(\d+)\.\d+$/.exec(tag);
    return (
      match != null &&
      (branch.major === undefined || Number(match[1]) === branch.major) &&
      (branch.minor === undefined || Number(match[2]) === branch.minor)
    );
  });
}
