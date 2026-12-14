/**
 * Builds the address of the GitHub page that creates a release for a tag.
 *
 * @param remote The address of the git remote, such as `git@github.com:owner/name.git` or `https://github.com/owner/name.git`.
 * @param tag The tag of the release.
 * @returns The address of the page, or `undefined` if the remote is not on GitHub.
 */
export function newReleaseUrl(remote: string, tag: string): string | undefined {
  const repository =
    /^(?:[a-z+]+:\/\/)?(?:[^@/]+@)?github\.com[:/](?<repository>[^/]+\/[^/]+?)(?:\.git)?\/?$/.exec(
      remote.trim(),
    )?.groups?.repository;
  return repository === undefined
    ? undefined
    : `https://github.com/${repository}/releases/new?tag=${encodeURIComponent(tag)}`;
}
