import { TYPE_BUMP_MAP } from "../constants.ts";
import type { Title } from "../types.ts";

/**
 * Parses a conventional pull request title, such as `feat(scope)!: Add a feature`.
 *
 * @param title The pull request title.
 * @returns The type, scope and description of the change and whether it is breaking, or `undefined` if the title does not follow the format or uses an unknown type.
 */
export function parseTitle(title: string): Title | undefined {
  const groups =
    /^(?<type>[a-z]+)(?:\((?<scope>[^()]+)\))?(?<breaking>!)?: (?<description>\S[\s\S]*)$/.exec(
      title.trim(),
    )?.groups;
  if (
    groups?.type === undefined ||
    groups.description === undefined ||
    !Object.hasOwn(TYPE_BUMP_MAP, groups.type)
  ) {
    return undefined;
  }
  return {
    breaking: groups.breaking === "!",
    description: groups.description,
    scope: groups.scope,
    type: groups.type,
  };
}
