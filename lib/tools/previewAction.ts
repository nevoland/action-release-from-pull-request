import { PREVIEW_LABEL } from "../constants.ts";
import type { Event } from "../types.ts";

/**
 * Determines what a `pull_request` event does to the previews of its pull request.
 *
 * @param event The event.
 * @returns `"publish"` when the preview label is added to an open pull request, or when the pull request with the label is opened, reopened or pushed to; `"stop"` when the label is removed, or when the pull request with the label is closed; otherwise `undefined`.
 */
export function previewAction({
  action,
  label,
  pull_request: pullRequest,
}: Pick<Event, "action" | "label" | "pull_request">):
  | "publish"
  | "stop"
  | undefined {
  if (action === "labeled" || action === "unlabeled") {
    return label?.name !== PREVIEW_LABEL
      ? undefined
      : action === "unlabeled"
        ? "stop"
        : pullRequest?.state === "open"
          ? "publish"
          : undefined;
  }
  if (!pullRequest?.labels.some(({ name }) => name === PREVIEW_LABEL)) {
    return undefined;
  }
  return action === "closed"
    ? "stop"
    : action === "opened" || action === "reopened" || action === "synchronize"
      ? "publish"
      : undefined;
}
