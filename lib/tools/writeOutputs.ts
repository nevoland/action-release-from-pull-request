import { appendFileSync } from "node:fs";

import { variable } from "./variable.ts";

/**
 * Sets the outputs of the step.
 *
 * @param outputs The output values, by name, each on a single line.
 */
export function writeOutputs(outputs: Record<string, string>): void {
  appendFileSync(
    variable("GITHUB_OUTPUT"),
    Object.entries(outputs)
      .map(([name, value]) => `${name}=${value}\n`)
      .join(""),
  );
}
