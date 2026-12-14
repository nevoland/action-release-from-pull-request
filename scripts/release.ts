import {
  compareVersions,
  git,
  latestVersion,
  newReleaseUrl,
  parseVersion,
} from "#lib";

/**
 * Publishes a version of the action: tags the current commit with `vX.Y.Z`, moves the `vX` tag of its major version to it, and pushes both tags to `origin` at once. The local tags are only changed once the push succeeds. Ends with the link to the GitHub page that creates the release of the tag.
 */
async function publishVersion(): Promise<void> {
  const [argument] = process.argv.slice(2);
  if (argument === undefined) {
    throw new Error("Give the version to publish: npm run release -- 1.2.3");
  }
  const version = argument.replace(/^v/, "");
  const [major] = parseVersion(version);
  const tag = `v${version}`;
  const majorTag = `v${major}`;
  const latest = latestVersion(
    await git("tag", "--list", `${majorTag}.*`),
    "0.0.0",
  );
  if (compareVersions(version, latest) <= 0) {
    throw new Error(
      `Version ${version} must be higher than ${latest}, the latest version of ${majorTag}.`,
    );
  }
  const [commit = ""] = await git("rev-parse", "HEAD");
  await git(
    "push",
    "--atomic",
    "origin",
    `${commit}:refs/tags/${tag}`,
    `+${commit}:refs/tags/${majorTag}`,
  );
  await git("tag", tag, commit);
  await git("tag", "--force", majorTag, commit);
  process.stdout.write(
    `Published ${tag} and moved ${majorTag} to commit ${commit.slice(0, 7)}.\n`,
  );
  const [remote = ""] = await git("remote", "get-url", "origin");
  const url = newReleaseUrl(remote, tag);
  if (url !== undefined) {
    process.stdout.write(`Create the GitHub release of ${tag}: ${url}\n`);
  }
}

try {
  await publishVersion();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
