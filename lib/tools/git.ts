import { execFile } from "node:child_process";
import { promisify } from "node:util";

/**
 * Runs a git command in the current directory.
 *
 * @param parameters The parameters of the git command.
 * @returns A promise of the lines of the trimmed command output.
 */
export async function git(...parameters: string[]): Promise<string[]> {
  const { stdout } = await promisify(execFile)("git", parameters);
  const output = stdout.trim();
  return output === "" ? [] : output.split("\n");
}
