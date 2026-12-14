import { github } from "./github.ts";
import { githubList } from "./githubList.ts";

/**
 * Creates the comment of a pull request that contains a marker, or replaces it if it exists, with the GitHub API.
 *
 * @param number The number of the pull request.
 * @param body The Markdown body of the comment, which contains the marker.
 * @param marker The text that identifies the comment.
 * @throws If a request fails.
 */
export async function upsertComment(
  number: number,
  body: string,
  marker: string,
): Promise<void> {
  const comments = await githubList<{ body?: string; id: number }>(
    `/issues/${number}/comments`,
  );
  const existing = comments.find((comment) => comment.body?.includes(marker));
  await github(
    existing === undefined
      ? `/issues/${number}/comments`
      : `/issues/comments/${existing.id}`,
    { body: { body }, method: existing === undefined ? "POST" : "PATCH" },
  );
}
