import { TYPE_BUMP_MAP } from "../constants.ts";
import type { Title } from "../types.ts";

/**
 * Parses a conventional pull request title, such as `feat(scope)!: Add a feature`.
 *
 * @param title The pull request title.
 * @returns The type of the change and whether it is breaking, or `undefined` if the title does not follow the format or uses an unknown type.
 */
export function parseTitle(title: string): Title | undefined {
  const match = /^(?<type>[a-z]+)(?:\([^()]+\))?(?<breaking>!)?: \S/.exec(
    title.trim(),
  );
  const type = match?.groups?.type;
  if (type === undefined || !Object.hasOwn(TYPE_BUMP_MAP, type)) {
    return undefined;
  }
  return { breaking: match?.groups?.breaking === "!", type };
}
