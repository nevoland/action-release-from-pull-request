import { github } from "./github.ts";

/**
 * Sends a query to the GitHub GraphQL API.
 *
 * @param query The GraphQL query.
 * @param variables The values of the variables of the query.
 * @returns A promise of the data of the response.
 * @throws If the request fails, or if the response reports an error, even alongside partial data.
 */
export async function githubQuery<Data>(
  query: string,
  variables: Record<string, unknown>,
): Promise<Data> {
  const { data: response } = await github<{
    data?: Data;
    errors?: { message: string }[];
  }>(process.env.GITHUB_GRAPHQL_URL ?? "https://api.github.com/graphql", {
    body: { query, variables },
    method: "POST",
  });
  if (
    (response.errors !== undefined && response.errors.length > 0) ||
    response.data == null
  ) {
    throw new Error(
      `The GitHub query failed: ${response.errors?.map(({ message }) => message).join(" ") ?? "it returned no data."}`,
    );
  }
  return response.data;
}
