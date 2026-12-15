import { afterEach, beforeEach, expect, test } from "vitest";

import type { Actor, PullRequestHistory } from "../types.ts";
import { checkEdits } from "./checkEdits.ts";

const merged = "2026-12-01T10:00:00Z";
const later = "2026-12-02T08:00:00Z";
const graphqlUrl = "https://api.github.test/graphql";

/**
 * Permission of each account on the repository, or the status of the failed response.
 */
const permissionMap: Record<string, number | string> = {
  admin: "admin",
  hidden: 403,
  maintainer: "write",
  reader: "read",
};

const { fetch: realFetch } = globalThis;
let histories: PullRequestHistory[] = [];
let requests: string[] = [];

function respond(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
    status,
  });
}

function user(login: string): Actor {
  return { __typename: "User", login };
}

function bot(login: string): Actor {
  return { __typename: "Bot", login };
}

function history(
  number: number,
  changes: Partial<PullRequestHistory> = {},
): PullRequestHistory {
  return {
    author: user("author"),
    body: `Description of change ${number}`,
    editor: null,
    lastEditedAt: null,
    mergedAt: merged,
    number,
    timelineItems: { nodes: [] },
    title: `fix: change ${number}`,
    ...changes,
  };
}

function rename(
  actor: Actor,
  createdAt: string,
): Pick<PullRequestHistory, "timelineItems"> {
  return { timelineItems: { nodes: [{ actor, createdAt }] } };
}

function pullRequest(number: number) {
  return {
    body: `Description of change ${number}` as string | null,
    node_id: `PR_${number}`,
    number,
    title: `fix: change ${number}`,
  };
}

beforeEach(() => {
  process.env.GITHUB_API_URL = "https://api.github.test";
  process.env.GITHUB_GRAPHQL_URL = graphqlUrl;
  process.env.GITHUB_REPOSITORY = "owner/repo";
  process.env.GITHUB_TOKEN = "token";
  histories = [];
  requests = [];
  globalThis.fetch = async (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = String(input);
    requests.push(url);
    if (url === graphqlUrl) {
      const { variables } = JSON.parse(String(init?.body)) as {
        variables: { ids: string[] };
      };
      const nodes = variables.ids.map(
        (id) => histories.find(({ number }) => `PR_${number}` === id) ?? null,
      );
      const missing = variables.ids.filter((_, index) => nodes[index] == null);
      return respond(200, {
        data: { nodes },
        ...(missing.length > 0
          ? {
              errors: missing.map((id) => ({
                message: `Could not resolve to a node with the global id of '${id}'.`,
              })),
            }
          : {}),
      });
    }
    const login =
      /\/repos\/owner\/repo\/collaborators\/(?<login>[^/]+)\/permission$/.exec(
        url,
      )?.groups?.login;
    const permission = login === undefined ? undefined : permissionMap[login];
    if (permission === undefined) {
      return respond(404, { message: "Not Found" });
    }
    return typeof permission === "number"
      ? respond(permission, { message: "Forbidden" })
      : respond(200, { permission });
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

test("accepts pull requests that nobody edited after their merge", async () => {
  histories = [
    history(12, {
      editor: user("reader"),
      lastEditedAt: "2026-12-01T09:00:00Z",
      ...rename(user("reader"), "2026-12-01T09:30:00Z"),
    }),
  ];
  await expect(checkEdits([pullRequest(12)])).resolves.toBeUndefined();
  expect(requests).toEqual([graphqlUrl]);
});

test("accepts edits made after the merge by accounts that can write to the repository", async () => {
  histories = [
    history(12, { editor: user("maintainer"), lastEditedAt: later }),
    history(13, rename(user("maintainer"), later)),
    history(14, rename(user("admin"), later)),
  ];
  await expect(
    checkEdits([pullRequest(12), pullRequest(13), pullRequest(14)]),
  ).resolves.toBeUndefined();
  expect(
    requests.filter((url) =>
      url.endsWith("/collaborators/maintainer/permission"),
    ),
  ).toHaveLength(1);
});

test("refuses a description edited after the merge by an account that cannot write to the repository", async () => {
  histories = [history(12, { editor: user("reader"), lastEditedAt: later })];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The description of pull request #12 was edited after its merge by reader, who cannot write to the repository, so releasing it would publish text that nobody reviewed. Check the description, then change it yourself to accept it.",
  );
});

test("refuses a title changed after the merge by an account that GitHub does not find", async () => {
  histories = [history(12, rename(user("someone"), later))];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The title of pull request #12 was edited after its merge by someone, who cannot write to the repository",
  );
});

test("refuses an edit made after the merge by a deleted account", async () => {
  histories = [history(12, { lastEditedAt: later })];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The description of pull request #12 was edited after its merge by a deleted account, who cannot write to the repository",
  );
});

test("refuses a pull request whose history shows no merge", async () => {
  histories = [history(12, { mergedAt: null })];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The merge and edit history of pull request #12 cannot be read, so its title and description cannot be trusted.",
  );
});

test("fails when GitHub cannot find a pull request", async () => {
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The GitHub query failed: Could not resolve to a node with the global id of 'PR_12'.",
  );
});

test("fails when the permission of an editor cannot be read", async () => {
  histories = [history(12, { editor: user("hidden"), lastEditedAt: later })];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "failed with status 403",
  );
});

test("reads the histories a hundred pull requests at a time", async () => {
  const numbers = Array.from({ length: 150 }, (_, index) => index + 1);
  histories = numbers.map((number) => history(number));
  await expect(checkEdits(numbers.map(pullRequest))).resolves.toBeUndefined();
  expect(requests).toEqual([graphqlUrl, graphqlUrl]);
});

test("reads a missing description as an empty one", async () => {
  histories = [history(12, { body: "" })];
  await expect(
    checkEdits([{ ...pullRequest(12), body: null }]),
  ).resolves.toBeUndefined();
});

test("refuses a title or description that changed while the release was reading it", async () => {
  histories = [
    history(12, { title: "feat!: change 12" }),
    history(13, { body: "# Release notes\n\nAnother text" }),
  ];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The title or description of pull request #12 changed while the release was reading it. Rerun the workflow to check the new text.",
  );
  await expect(checkEdits([pullRequest(13)])).rejects.toThrow(
    "The title or description of pull request #13 changed while the release was reading it.",
  );
});

test("accepts the edits that the bot that opened a pull request makes after its merge", async () => {
  histories = [
    history(12, {
      author: bot("dependabot"),
      editor: bot("dependabot"),
      lastEditedAt: later,
      ...rename(bot("dependabot"), later),
    }),
  ];
  await expect(checkEdits([pullRequest(12)])).resolves.toBeUndefined();
  expect(requests).toEqual([graphqlUrl]);
});

test("refuses the edits that another bot makes after the merge", async () => {
  histories = [
    history(12, {
      author: bot("dependabot"),
      editor: bot("other-app"),
      lastEditedAt: later,
    }),
  ];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The description of pull request #12 was edited after its merge by other-app, who cannot write to the repository",
  );
});

test("refuses the edits that a person makes after the merge to the pull request they opened", async () => {
  histories = [
    history(12, { author: user("reader"), ...rename(user("reader"), later) }),
  ];
  await expect(checkEdits([pullRequest(12)])).rejects.toThrow(
    "The title of pull request #12 was edited after its merge by reader, who cannot write to the repository",
  );
});
