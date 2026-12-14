import { githubList } from "./githubList.ts";

/**
 * Lists the names of the branches or of the tags of the repository, with the GitHub API.
 *
 * @param kind `heads` for the branches, `tags` for the tags.
 * @param prefix The start of the names to list, such as `v` for version tags.
 * @returns A promise of the names, without their `refs/heads/` or `refs/tags/` prefix.
 * @throws If the request fails.
 */
export async function remoteRefList(
  kind: "heads" | "tags",
  prefix = "",
): Promise<string[]> {
  return (
    await githubList<{ ref: string }>(`/git/matching-refs/${kind}/${prefix}`)
  ).map(({ ref }) => ref.slice(`refs/${kind}/`.length));
}
