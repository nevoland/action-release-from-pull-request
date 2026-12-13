import { TYPE_BUMP_MAP } from "../constants.ts";
import type { Bump, Title } from "../types.ts";

/**
 * Determines the version bump of a change.
 *
 * @param title The parsed pull request title.
 * @param notes The release notes of the pull request.
 * @returns `"major"` if the title is marked with `!` or the notes contain `BREAKING CHANGE` or `BREAKING-CHANGE`, otherwise the bump of the title type, or `undefined` for types that do not release.
 */
export function releaseType(title: Title, notes: string): Bump | undefined {
  return title.breaking || /BREAKING[ -]CHANGE/.test(notes)
    ? "major"
    : TYPE_BUMP_MAP[title.type];
}
