import { variable } from "./variable.ts";

/**
 * Sends a request to the GitHub REST API about the repository of the workflow.
 *
 * @param path The path of the endpoint after the repository, such as `/commits/abc123/pulls`, or the full address of a page returned by the API.
 * @param options The method of the request, `GET` by default, and its JSON body.
 * @returns A promise of the parsed JSON response and of the address of its next page, if any.
 * @throws If the request fails.
 */
export async function github<Data>(
  path: string,
  { body, method = "GET" }: { body?: unknown; method?: string } = {},
): Promise<{ data: Data; next: string | undefined }> {
  const url = /^https?:\/\//.test(path)
    ? path
    : `${process.env.GITHUB_API_URL ?? "https://api.github.com"}/repos/${variable("GITHUB_REPOSITORY")}${path}`;
  const response = await fetch(url, {
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${variable("GITHUB_TOKEN")}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      "X-GitHub-Api-Version": "2022-11-28",
    },
    method,
  });
  if (!response.ok) {
    throw new Error(
      `The GitHub request ${method} ${url} failed with status ${response.status}: ${await response.text()}`,
    );
  }
  return {
    data: (await response.json()) as Data,
    next: /<(?<next>[^>]+)>;\s*rel="next"/.exec(
      response.headers.get("link") ?? "",
    )?.groups?.next,
  };
}
