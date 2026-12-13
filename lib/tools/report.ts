import { appendFileSync } from "node:fs";

import { variable } from "./variable.ts";

/**
 * Writes Markdown text to the log and to the job summary.
 *
 * @param text The Markdown text.
 */
export function report(text: string): void {
  process.stdout.write(`${text}\n`);
  appendFileSync(variable("GITHUB_STEP_SUMMARY"), `${text}\n`);
}
