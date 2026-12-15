import { appendFileSync } from "node:fs";

import { variable } from "./variable.ts";

/**
 * Sets the outputs of the step.
 *
 * @param outputs The output values, by name, each on a single line.
 * @throws If a value spans several lines, since each of its lines would set another output.
 */
export function writeOutputs(outputs: Record<string, string>): void {
  const entries = Object.entries(outputs);
  const multiline = entries.find(([, value]) => /[\r\n]/.test(value));
  if (multiline !== undefined) {
    throw new Error(
      `The output ${multiline[0]} spans several lines, which would let it set other outputs.`,
    );
  }
  appendFileSync(
    variable("GITHUB_OUTPUT"),
    entries.map(([name, value]) => `${name}=${value}\n`).join(""),
  );
}
