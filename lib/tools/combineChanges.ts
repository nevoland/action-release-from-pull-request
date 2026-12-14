import { BUMP_LIST } from "../constants.ts";
import type { Bump, Change } from "../types.ts";

/**
 * Combines the changes of several pull requests into one release.
 *
 * @param changes The changes, oldest first.
 * @returns The highest version bump, or `undefined` if no change releases; the release title, which is the title of the oldest change with the highest bump followed by the number of other releasing changes, or an empty string if no change releases; and the release notes of the releasing changes, each followed by the number of its pull request.
 */
export function combineChanges(changes: Change[]): {
  bump: Bump | undefined;
  notes: string;
  title: string;
} {
  const released = changes.filter(
    (change): change is Change & { bump: Bump } => change.bump !== undefined,
  );
  const highest = released.reduce<(Change & { bump: Bump }) | undefined>(
    (highest, change) =>
      highest === undefined ||
      BUMP_LIST.indexOf(change.bump) > BUMP_LIST.indexOf(highest.bump)
        ? change
        : highest,
    undefined,
  );
  const others = released.length - 1;
  return {
    bump: highest?.bump,
    notes: released
      .map(({ notes, number }) => `${notes}\n\n(#${number})`)
      .join("\n\n"),
    title:
      highest === undefined
        ? ""
        : others === 0
          ? highest.title
          : `${highest.title}, and ${others} more ${others === 1 ? "change" : "changes"}`,
  };
}
