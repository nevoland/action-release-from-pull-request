import type { MergedPullRequest } from "../types.ts";
import { postMergeEditList } from "./postMergeEditList.ts";
import { pullRequestHistoryList } from "./pullRequestHistoryList.ts";
import { repositoryPermission } from "./repositoryPermission.ts";

/**
 * Checks that nobody without write access to the repository edited the title or the description of merged pull requests at or after their merge, since releasing them would publish text that nobody reviewed. A later edit by someone with write access accepts the earlier ones. The bot that opened a pull request, such as Dependabot or Renovate, may edit it too, since such bots update the pull requests they open, while a person who opened a pull request may not. The history is read with the title and description it leads to, which must be those of the pull requests, so that an edit made while the release reads them cannot slip in.
 *
 * @param pullRequests The merged pull requests, with the title and description that the release publishes.
 * @throws If an account without write access, other than the bot that opened the pull request, or a deleted account made the last edit of a title or description at or after the merge, if the history of a pull request cannot be read, or if a title or description changed while the release read it.
 */
export async function checkEdits(
  pullRequests: Pick<
    MergedPullRequest,
    "body" | "node_id" | "number" | "title"
  >[],
): Promise<void> {
  const histories = await pullRequestHistoryList(
    pullRequests.map(({ node_id: id }) => id),
  );
  const unknown = pullRequests.find(
    ({ number }) =>
      !histories.some(
        (history) => history.number === number && history.mergedAt != null,
      ),
  );
  if (unknown !== undefined) {
    throw new Error(
      `The merge and edit history of pull request #${unknown.number} cannot be read, so its title and description cannot be trusted.`,
    );
  }
  const changed = pullRequests.find(({ body, number, title }) =>
    histories.some(
      (history) =>
        history.number === number &&
        (history.title !== title || history.body !== (body ?? "")),
    ),
  );
  if (changed !== undefined) {
    throw new Error(
      `The title or description of pull request #${changed.number} changed while the release was reading it. Rerun the workflow to check the new text.`,
    );
  }
  const edits = postMergeEditList(histories).filter(
    ({ byAuthorBot }) => !byAuthorBot,
  );
  const writers = (
    await Promise.all(
      [
        ...new Set(
          edits
            .map(({ login }) => login)
            .filter((login) => login !== undefined),
        ),
      ].map(async (login) =>
        ["admin", "write"].includes(await repositoryPermission(login))
          ? [login]
          : [],
      ),
    )
  ).flat();
  const unreviewed = edits.find(
    ({ login }) => login === undefined || !writers.includes(login),
  );
  if (unreviewed !== undefined) {
    const { field, login, number } = unreviewed;
    throw new Error(
      `The ${field} of pull request #${number} was edited after its merge by ${login ?? "a deleted account"}, who cannot write to the repository, so releasing it would publish text that nobody reviewed. Check the ${field}, then change it yourself to accept it.`,
    );
  }
}
