import type { Branch, PrereleaseBranch } from "../types.ts";
import { bumpVersion } from "./bumpVersion.ts";
import { compareVersions } from "./compareVersions.ts";
import { versionLevel } from "./versionLevel.ts";

/**
 * Checks that the version a prerelease branch prepares is not released yet, and follows the highest lower version among the released versions and the versions that the other prerelease branches prepare.
 *
 * @param branch The prerelease branch.
 * @param tags The tag names of the repository.
 * @param branches The branches of the repository.
 * @param fallback The version to start from without lower versions, such as the version of `package.json`.
 * @throws If the version is released, or does not follow the highest lower version.
 */
export function checkTarget(
  branch: PrereleaseBranch,
  tags: string[],
  branches: Branch[],
  fallback: string,
): void {
  const { version } = branch.prerelease;
  const released = tags
    .filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag))
    .map((tag) => tag.slice(1));
  if (released.includes(version)) {
    throw new Error(
      `Version ${version} is already released, so branch ${branch.name} has nothing left to prepare: rename it after a version that is not released yet.`,
    );
  }
  const previous = [
    fallback,
    ...released,
    ...branches.map(({ prerelease }) => prerelease?.version),
  ]
    .filter(
      (lower): lower is string =>
        lower !== undefined && compareVersions(lower, version) < 0,
    )
    .reduce<string | undefined>(
      (highest, lower) =>
        highest === undefined || compareVersions(lower, highest) > 0
          ? lower
          : highest,
      undefined,
    );
  if (
    previous === undefined ||
    bumpVersion(previous, versionLevel(version)) !== version
  ) {
    throw new Error(
      previous === undefined
        ? `Branch ${branch.name} prepares version ${version}, which follows no version.`
        : `Branch ${branch.name} prepares version ${version}, which does not follow ${previous}: rename it after ${bumpVersion(previous, "patch")}, ${bumpVersion(previous, "minor")} or ${bumpVersion(previous, "major")}.`,
    );
  }
}
