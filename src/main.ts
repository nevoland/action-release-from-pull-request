import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Event } from "#lib";
import {
  analyzePullRequest,
  checkBump,
  combineChanges,
  commitRange,
  git,
  latestVersion,
  mergedPullRequests,
  nextVersion,
  parseBranch,
  report,
  variable,
} from "#lib";

async function release(): Promise<void> {
  const mode = process.env.INPUT_MODE || "release";
  const eventName = variable("GITHUB_EVENT_NAME");
  const event = JSON.parse(
    readFileSync(variable("GITHUB_EVENT_PATH"), "utf8"),
  ) as Event;
  const pullRequest = mode === "check" ? event.pull_request : undefined;
  if (mode !== "check" && mode !== "release") {
    throw new Error(`The mode must be "check" or "release", not "${mode}".`);
  }
  if (mode === "check" && pullRequest === undefined) {
    throw new Error(
      `The check mode runs on pull_request events, not ${eventName} events.`,
    );
  }
  if (mode === "release" && eventName !== "push") {
    throw new Error(
      `The release mode runs on push events, not ${eventName} events.`,
    );
  }
  const defaultBranch = event.repository.default_branch;
  const branchName = pullRequest?.base.ref ?? variable("GITHUB_REF_NAME");
  const branch = parseBranch(branchName, defaultBranch);
  if (branch === undefined) {
    throw new Error(
      `Releases are made from the default branch ${defaultBranch}, or from maintenance branches named like 1.x or 1.2.x, not from ${branchName}.`,
    );
  }
  if (pullRequest !== undefined) {
    const { bump, notes, title } = combineChanges([
      analyzePullRequest(pullRequest),
    ]);
    if (bump === undefined) {
      report(
        "### No release\n\nMerging this pull request releases no new version.",
      );
      return;
    }
    checkBump(bump, branch);
    report(
      `### Release\n\nMerging this pull request releases a ${bump} version titled "${title}", with the npm dist-tag \`${branch.distTag}\`.\n\n${notes}`,
    );
    return;
  }
  const [shallow] = await git("rev-parse", "--is-shallow-repository");
  if (shallow === "true") {
    throw new Error(
      'The repository is a shallow clone: check it out with "fetch-depth: 0" to get its tags and history.',
    );
  }
  const packageVersion = (
    JSON.parse(readFileSync("package.json", "utf8")) as { version: string }
  ).version;
  const tags = await git("tag", "--merged", "HEAD", "--list", "v*");
  const previous = latestVersion(tags, packageVersion);
  const previousTag = tags.includes(`v${previous}`)
    ? `v${previous}`
    : undefined;
  const { bump, notes, title } = combineChanges(
    (
      await mergedPullRequests(
        commitRange(previousTag, event.before),
        branch.name,
      )
    ).map(analyzePullRequest),
  );
  if (bump === undefined) {
    report(
      `### No release\n\nNo pull request merged since ${previousTag ?? "the previous push"} releases a new version.`,
    );
    return;
  }
  const version = nextVersion(previous, bump, branch);
  const tag = `v${version}`;
  if ((await git("tag", "--list", tag)).length > 0) {
    throw new Error(`The tag ${tag} already exists.`);
  }
  const notesFile = join(
    process.env.RUNNER_TEMP ?? tmpdir(),
    "release-notes.md",
  );
  writeFileSync(notesFile, `${notes}\n`);
  appendFileSync(
    variable("GITHUB_OUTPUT"),
    [
      `dist-tag=${branch.distTag}`,
      `latest=${branch.major === undefined}`,
      `notes-file=${notesFile}`,
      `tag=${tag}`,
      `title=${title}`,
      `version=${version}`,
      "",
    ].join("\n"),
  );
  report(
    `### Release ${tag}\n\nReleasing version ${version} titled "${title}", with the npm dist-tag \`${branch.distTag}\`, after ${previousTag ?? `version ${previous} of package.json`}.\n\n${notes}`,
  );
}

try {
  await release();
} catch (error) {
  console.error(
    `::error::${error instanceof Error ? error.message : String(error)}`,
  );
  process.exitCode = 1;
}
