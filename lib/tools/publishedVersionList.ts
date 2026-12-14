import { execFile } from "node:child_process";
import { promisify } from "node:util";

/**
 * Lists the published versions of a package, with `npm view` on the registry that npm is set up with.
 *
 * @param name The name of the package.
 * @returns A promise of the versions, empty if the package is not published.
 * @throws If npm fails for another reason than a missing package.
 */
export async function publishedVersionList(name: string): Promise<string[]> {
  try {
    const { stdout } = await promisify(execFile)("npm", [
      "view",
      name,
      "versions",
      "--json",
    ]);
    const versions = JSON.parse(stdout.trim() || "[]") as string | string[];
    return typeof versions === "string" ? [versions] : versions;
  } catch (error) {
    const { stderr = "", stdout = "" } = error as {
      stderr?: string;
      stdout?: string;
    };
    if (`${stdout}${stderr}`.includes("E404")) {
      return [];
    }
    throw error;
  }
}
