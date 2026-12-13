import { BUMP_LIST } from "../constants.ts";
import type { Bump, Change } from "../types.ts";

/**
 * Combines the changes of several pull requests into one release.
 *
 * @param changes The changes, oldest first.
 * @returns The highest version bump, or `undefined` if no change releases, and the release notes of the releasing changes, each followed by the number of its pull request.
 */
export function combineChanges(changes: Change[]): {
  bump: Bump | undefined;
  notes: string;
} {
  const released = changes.filter(
    (change): change is Change & { bump: Bump } => change.bump !== undefined,
  );
  return {
    bump: released.reduce<Bump | undefined>(
      (highest, { bump }) =>
        highest === undefined ||
        BUMP_LIST.indexOf(bump) > BUMP_LIST.indexOf(highest)
          ? bump
          : highest,
      undefined,
    ),
    notes: released
      .map(({ notes, number }) => `${notes}\n\n(#${number})`)
      .join("\n\n"),
  };
}
