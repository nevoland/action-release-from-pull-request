import { github } from "./github.ts";

/**
 * Reads the version of the `package.json` file at the root of the repository, at a commit, with the GitHub API.
 *
 * @param ref The commit hash, branch or tag.
 * @returns A promise of the version.
 * @throws If the request fails, or if the file has no version.
 */
export async function remotePackageVersion(ref: string): Promise<string> {
  const { data } = await github<{ content: string }>(
    `/contents/package.json?ref=${encodeURIComponent(ref)}`,
  );
  const { version } = JSON.parse(
    Buffer.from(data.content, "base64").toString("utf8"),
  ) as { version?: unknown };
  if (typeof version !== "string") {
    throw new Error(`The package.json file at ${ref} has no version.`);
  }
  return version;
}
