import type { Actor, PullRequestEdit, PullRequestHistory } from "../types.ts";

/**
 * Lists the edits of the titles and descriptions of merged pull requests made at or after their merge, including within the same second, since the dates have no finer precision. Only the last edit of each field counts, since a later edit accepts the earlier ones. Each edit tells whether the bot that opened the pull request made it.
 *
 * @param histories The history of the pull requests.
 * @returns The last edit of the title and of the description of each pull request, when made at or after its merge.
 */
export function postMergeEditList(
  histories: PullRequestHistory[],
): PullRequestEdit[] {
  return histories.flatMap(
    ({ author, editor, lastEditedAt, mergedAt, number, timelineItems }) => {
      if (mergedAt == null) {
        return [];
      }
      const merged = Date.parse(mergedAt);
      const rename = timelineItems.nodes.at(-1);
      const edit = (
        field: PullRequestEdit["field"],
        actor: Actor | null,
      ): PullRequestEdit => ({
        byAuthorBot:
          actor?.__typename === "Bot" &&
          author?.__typename === "Bot" &&
          actor.login === author.login,
        field,
        login: actor?.login,
        number,
      });
      return [
        ...(lastEditedAt != null && Date.parse(lastEditedAt) >= merged
          ? [edit("description", editor)]
          : []),
        ...(rename != null && Date.parse(rename.createdAt) >= merged
          ? [edit("title", rename.actor)]
          : []),
      ];
    },
  );
}
