import { github } from "./github.ts";

/**
 * Lists every item of a paginated endpoint of the GitHub REST API about the repository of the workflow.
 *
 * @param path The path of the endpoint after the repository, such as `/issues/12/comments`, or the full address of a page returned by the API.
 * @returns A promise of the items of this page and of all the next ones.
 * @throws If a request fails.
 */
export async function githubList<Data>(path: string): Promise<Data[]> {
  const { data, next } = await github<Data[]>(
    /^https?:\/\//.test(path)
      ? path
      : `${path}${path.includes("?") ? "&" : "?"}per_page=100`,
  );
  return next === undefined
    ? data
    : [...data, ...(await githubList<Data>(next))];
}
