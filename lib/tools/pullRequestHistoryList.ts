import type { PullRequestHistory } from "../types.ts";
import { githubQuery } from "./githubQuery.ts";

/**
 * Lists the title, description, author, and merge and edit history of pull requests, with the GitHub GraphQL API, a hundred pull requests at a time, the most that one query reads.
 *
 * @param ids The global identifiers of the pull requests.
 * @returns A promise of the history of each pull request that GitHub finds.
 * @throws If a request fails, or if GitHub cannot resolve an identifier.
 */
export async function pullRequestHistoryList(
  ids: string[],
): Promise<PullRequestHistory[]> {
  const batches = Array.from(
    { length: Math.ceil(ids.length / 100) },
    (_, index) => ids.slice(index * 100, (index + 1) * 100),
  );
  return batches.reduce<Promise<PullRequestHistory[]>>(
    async (previous, batch) => [
      ...(await previous),
      ...(
        await githubQuery<{ nodes: (PullRequestHistory | null)[] }>(
          `query ($ids: [ID!]!) {
            nodes(ids: $ids) {
              ... on PullRequest {
                author { __typename login }
                body
                editor { __typename login }
                lastEditedAt
                mergedAt
                number
                timelineItems(itemTypes: [RENAMED_TITLE_EVENT], last: 1) {
                  nodes { ... on RenamedTitleEvent { actor { __typename login } createdAt } }
                }
                title
              }
            }
          }`,
          { ids: batch },
        )
      ).nodes.filter((history) => history != null),
    ],
    Promise.resolve([]),
  );
}
