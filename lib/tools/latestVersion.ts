import { compareVersions } from "./compareVersions.ts";

/**
 * Finds the highest version among tags of the form `vX.Y.Z`, ignoring prereleases and other tags.
 *
 * @param tags The tag names.
 * @param fallback The version to use if there is no such tag.
 * @returns The highest version, without its `v` prefix.
 */
export function latestVersion(tags: string[], fallback: string): string {
  const versions = tags
    .filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag))
    .map((tag) => tag.slice(1));
  return versions.reduce(
    (latest, version) =>
      compareVersions(version, latest) > 0 ? version : latest,
    versions[0] ?? fallback,
  );
}
