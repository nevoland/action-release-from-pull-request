import { TYPE_LABEL_MAP } from "../constants.ts";
import type { Title } from "../types.ts";

/**
 * Formats the release title of a change, such as `New feature (parser, breaking change): add the strict mode` for `feat(parser)!: add the strict mode`.
 *
 * @param title The parsed pull request title.
 * @param breaking Whether the change is breaking, from its title or from its release notes.
 * @returns The label of the type, followed by the scope and the breaking change mention between parentheses when present, and the description on a single line.
 */
export function changeTitle(
  { description, scope, type }: Title,
  breaking: boolean,
): string {
  const qualifiers = [scope, breaking ? "breaking change" : undefined].filter(
    (qualifier) => qualifier !== undefined,
  );
  return `${TYPE_LABEL_MAP[type] ?? type}${qualifiers.length > 0 ? ` (${qualifiers.join(", ")})` : ""}: ${description.replace(/\s+/g, " ")}`;
}
