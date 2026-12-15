import { randomUUID } from "node:crypto";
import { appendFileSync } from "node:fs";

import { variable } from "./variable.ts";

/**
 * Writes Markdown text to the log and to the job summary. The runner ignores the workflow commands of the text in the log, between a stop and a resume around it with a new random token, so that the titles and release notes of pull requests cannot set outputs or report errors of the step.
 *
 * @param text The Markdown text.
 */
export function report(text: string): void {
  const token = randomUUID();
  process.stdout.write(`::stop-commands::${token}\n${text}\n::${token}::\n`);
  appendFileSync(variable("GITHUB_STEP_SUMMARY"), `${text}\n`);
}
