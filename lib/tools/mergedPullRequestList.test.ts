import { afterEach, beforeEach, expect, test } from "vitest";

import type { MergedPullRequest } from "../types.ts";
import { mergedPullRequestList } from "./mergedPullRequestList.ts";

const { fetch: realFetch } = globalThis;

/**
 * Pull requests associated with each commit, as the GitHub API returns them.
 */
let commitMap: Record<string, MergedPullRequest[]> = {};

function pullRequest(
  number: number,
  {
    base = "main",
    merged = true,
    repository = "owner/repo",
  }: { base?: string; merged?: boolean; repository?: string } = {},
): MergedPullRequest {
  return {
    base: { ref: base, repo: { full_name: repository } },
    body: null,
    head: { ref: `change-${number}`, repo: { full_name: repository } },
    merged_at: merged ? "2026-12-01T10:00:00Z" : null,
    node_id: `PR_${number}`,
    number,
    title: `fix: change ${number}`,
  };
}

function numberList(pullRequests: MergedPullRequest[]): number[] {
  return pullRequests.map(({ number }) => number);
}

beforeEach(() => {
  process.env.GITHUB_API_URL = "https://api.github.test";
  process.env.GITHUB_REPOSITORY = "owner/repo";
  process.env.GITHUB_TOKEN = "token";
  commitMap = {};
  globalThis.fetch = async (
    input: string | URL | Request,
  ): Promise<Response> => {
    const sha = /\/repos\/owner\/repo\/commits\/(?<sha>[^/]+)\/pulls$/.exec(
      String(input),
    )?.groups?.sha;
    return new Response(
      JSON.stringify(
        sha === undefined ? { message: "Not Found" } : (commitMap[sha] ?? []),
      ),
      {
        headers: { "Content-Type": "application/json" },
        status: sha === undefined ? 404 : 200,
      },
    );
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

test("lists the merged pull requests of the commits without duplicates, in the order of their first commit", async () => {
  commitMap = {
    a1: [pullRequest(2)],
    b2: [pullRequest(1), pullRequest(2)],
  };
  expect(
    numberList(await mergedPullRequestList(["a1", "b2"], () => true)),
  ).toEqual([2, 1]);
});

test("ignores the open pull requests and the branches that do not count", async () => {
  commitMap = {
    a1: [
      pullRequest(1, { merged: false }),
      pullRequest(2, { base: "other" }),
      pullRequest(3),
    ],
  };
  expect(
    numberList(await mergedPullRequestList(["a1"], (ref) => ref === "main")),
  ).toEqual([3]);
});

test("ignores the pull requests merged in another repository, even with the same number", async () => {
  commitMap = {
    a1: [
      pullRequest(4, { repository: "mallory/repo" }),
      pullRequest(4, { repository: "Owner/Repo" }),
    ],
  };
  expect(
    (await mergedPullRequestList(["a1"], () => true)).map(
      ({ base }) => base.repo.full_name,
    ),
  ).toEqual(["Owner/Repo"]);
});
