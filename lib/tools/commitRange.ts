/**
 * Determines the `git rev-list` arguments that select the commits to release.
 *
 * @param previousTag The tag of the previous release, if any.
 * @param before The commit at the head of the branch before the push, if any.
 * @returns The commits since the previous tag, otherwise the commits of the push, otherwise the head commit.
 */
export function commitRange(
  previousTag: string | undefined,
  before: string | undefined,
): string[] {
  if (previousTag !== undefined) {
    return [`${previousTag}..HEAD`];
  }
  if (before !== undefined && !/^0+$/.test(before)) {
    return [`${before}..HEAD`];
  }
  return ["-1", "HEAD"];
}
