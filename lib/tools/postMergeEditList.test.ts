import { expect, test } from "vitest";

import type { Actor, PullRequestHistory } from "../types.ts";
import { postMergeEditList } from "./postMergeEditList.ts";

const merged = "2026-12-01T10:00:00Z";
const later = "2026-12-02T08:00:00Z";

function user(login: string): Actor {
  return { __typename: "User", login };
}

function bot(login: string): Actor {
  return { __typename: "Bot", login };
}

function history(
  changes: Partial<PullRequestHistory> = {},
): PullRequestHistory {
  return {
    author: user("author"),
    body: "",
    editor: null,
    lastEditedAt: null,
    mergedAt: merged,
    number: 12,
    timelineItems: { nodes: [] },
    title: "fix: handle empty input",
    ...changes,
  };
}

function rename(
  actor: Actor | null,
  createdAt: string,
): Pick<PullRequestHistory, "timelineItems"> {
  return { timelineItems: { nodes: [{ actor, createdAt }] } };
}

test("ignores the edits made before the merge", () => {
  expect(
    postMergeEditList([
      history({
        editor: user("author"),
        lastEditedAt: "2026-12-01T09:59:59Z",
        ...rename(user("author"), "2026-12-01T09:00:00Z"),
      }),
    ]),
  ).toEqual([]);
});

test("lists the last edit of the description after the merge", () => {
  expect(
    postMergeEditList([
      history({ editor: user("mallory"), lastEditedAt: later }),
    ]),
  ).toEqual([
    { byAuthorBot: false, field: "description", login: "mallory", number: 12 },
  ]);
});

test("lists the last change of the title after the merge", () => {
  expect(postMergeEditList([history(rename(user("mallory"), later))])).toEqual([
    { byAuthorBot: false, field: "title", login: "mallory", number: 12 },
  ]);
});

test("counts an edit made in the same second as the merge", () => {
  expect(
    postMergeEditList([
      history({ editor: user("author"), lastEditedAt: merged }),
    ]),
  ).toEqual([
    { byAuthorBot: false, field: "description", login: "author", number: 12 },
  ]);
});

test("gives no login for a deleted account", () => {
  expect(
    postMergeEditList([
      history({ lastEditedAt: later, ...rename(null, later) }),
    ]),
  ).toEqual([
    { byAuthorBot: false, field: "description", login: undefined, number: 12 },
    { byAuthorBot: false, field: "title", login: undefined, number: 12 },
  ]);
});

test("ignores the pull requests that are not merged", () => {
  expect(
    postMergeEditList([
      history({
        editor: user("author"),
        lastEditedAt: later,
        mergedAt: null,
      }),
    ]),
  ).toEqual([]);
});

test("tells the edits made by the bot that opened the pull request", () => {
  expect(
    postMergeEditList([
      history({
        author: bot("dependabot"),
        editor: bot("dependabot"),
        lastEditedAt: later,
        ...rename(bot("dependabot"), later),
      }),
    ]),
  ).toEqual([
    {
      byAuthorBot: true,
      field: "description",
      login: "dependabot",
      number: 12,
    },
    { byAuthorBot: true, field: "title", login: "dependabot", number: 12 },
  ]);
});

test("does not mistake another bot, or a person with the same login, for the bot that opened the pull request", () => {
  expect(
    postMergeEditList([
      history({
        author: bot("dependabot"),
        editor: bot("other-app"),
        lastEditedAt: later,
        ...rename(user("dependabot"), later),
      }),
    ]),
  ).toEqual([
    {
      byAuthorBot: false,
      field: "description",
      login: "other-app",
      number: 12,
    },
    { byAuthorBot: false, field: "title", login: "dependabot", number: 12 },
  ]);
});

test("does not exempt the person who opened the pull request", () => {
  expect(
    postMergeEditList([
      history({
        author: user("mallory"),
        editor: user("mallory"),
        lastEditedAt: later,
        ...rename(user("mallory"), later),
      }),
    ]),
  ).toEqual([
    { byAuthorBot: false, field: "description", login: "mallory", number: 12 },
    { byAuthorBot: false, field: "title", login: "mallory", number: 12 },
  ]);
});
