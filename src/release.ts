import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Branch, Event, PrereleaseBranch } from "#lib";
import {
  analyzePullRequest,
  checkBump,
  checkChannel,
  checkEdits,
  checkPromotion,
  checkReserved,
  checkTarget,
  combineChanges,
  commitRange,
  findPromotion,
  git,
  isPrereleaseBranch,
  latestReleaseTag,
  latestVersion,
  nextVersion,
  prereleaseBranchList,
  prereleaseVersion,
  releasedPullRequestList,
  remoteRefList,
  report,
  writeOutputs,
} from "#lib";

/**
 * Release that a push publishes.
 */
type Release = {
  distTag: string;
  latest: boolean;
  notes: string;
  prerelease: boolean;
  since: string;
  title: string;
  version: string;
};

/**
 * Computes the release of the pull requests merged into a branch since its previous release, sets the outputs that the next steps of the action publish, and reports it in the job summary.
 *
 * @param event The push event.
 * @param branch The pushed branch.
 * @throws If the repository is a shallow clone, if the branch cannot release, or if someone who cannot write to the repository edited the title or description of a released pull request after its merge.
 */
export async function release(event: Event, branch: Branch): Promise<void> {
  const [shallow] = await git("rev-parse", "--is-shallow-repository");
  if (shallow === "true") {
    throw new Error(
      'The repository is a shallow clone: check it out with "fetch-depth: 0" to get its tags and history.',
    );
  }
  const packageVersion = (
    JSON.parse(readFileSync("package.json", "utf8")) as { version: string }
  ).version;
  const [reachable, tags, branchNames] = await Promise.all([
    git("tag", "--merged", "HEAD", "--list", "v*"),
    git("tag", "--list", "v*"),
    remoteRefList("heads"),
  ]);
  const branches = prereleaseBranchList(branchNames, tags);
  const next = isPrereleaseBranch(branch)
    ? await prerelease(event, branch, reachable, tags, branches, packageVersion)
    : await stable(event, branch, reachable, branches, packageVersion);
  if (next === undefined) {
    return;
  }
  const { distTag, latest, notes, since, title, version } = next;
  const tag = `v${version}`;
  if (tags.includes(tag)) {
    throw new Error(`The tag ${tag} already exists.`);
  }
  const notesFile = join(
    process.env.RUNNER_TEMP ?? tmpdir(),
    "release-notes.md",
  );
  writeFileSync(notesFile, `${notes}\n`);
  writeOutputs({
    "dist-tag": distTag,
    latest: String(latest),
    "notes-file": notesFile,
    prerelease: String(next.prerelease),
    tag,
    title,
    version,
  });
  report(
    `### Release ${tag}\n\nReleasing version ${version} titled "${title}", with the npm dist-tag \`${distTag}\`, after ${since}.\n\n${notes}`,
  );
}

async function stable(
  event: Event,
  branch: Branch,
  reachable: string[],
  branches: PrereleaseBranch[],
  packageVersion: string,
): Promise<Release | undefined> {
  const previous = latestVersion(reachable, packageVersion);
  const previousTag = reachable.includes(`v${previous}`)
    ? `v${previous}`
    : undefined;
  const pullRequests = await releasedPullRequestList(
    commitRange(previousTag, event.before),
    branch,
    previous,
  );
  await checkEdits(pullRequests);
  const { bump, notes, title } = combineChanges(
    pullRequests.map(analyzePullRequest),
  );
  const promoted = findPromotion(pullRequests, branch);
  const release = {
    distTag: branch.distTag,
    latest: branch.major === undefined,
    notes,
    prerelease: false,
    since: previousTag ?? `version ${previous} of package.json`,
  };
  if (promoted !== undefined) {
    const { version } = promoted.prerelease;
    checkPromotion(previous, promoted, bump, branch);
    checkReserved(previous, version, branch, branches, version);
    return { ...release, title: title || version, version };
  }
  if (bump === undefined) {
    report(
      `### No release\n\nNo pull request merged since ${previousTag ?? "the previous push"} releases a new version.`,
    );
    return undefined;
  }
  const version = nextVersion(previous, bump, branch);
  checkReserved(previous, version, branch, branches);
  return { ...release, title, version };
}

async function prerelease(
  event: Event,
  branch: PrereleaseBranch,
  reachable: string[],
  tags: string[],
  branches: PrereleaseBranch[],
  packageVersion: string,
): Promise<Release | undefined> {
  checkChannel(branch, branches);
  checkTarget(branch, tags, branches, packageVersion);
  const previousTag = latestReleaseTag(reachable);
  const pullRequests = await releasedPullRequestList(
    commitRange(previousTag, event.before),
    branch,
    packageVersion,
  );
  await checkEdits(pullRequests);
  const { bump, notes, title } = combineChanges(
    pullRequests.map(analyzePullRequest),
  );
  if (bump === undefined) {
    report(
      `### No release\n\nNo pull request merged since ${previousTag ?? "the previous push"} releases a new version.`,
    );
    return undefined;
  }
  checkBump(bump, branch);
  return {
    distTag: branch.distTag,
    latest: false,
    notes,
    prerelease: true,
    since: previousTag ?? "the previous push",
    title,
    version: prereleaseVersion(branch, tags),
  };
}
