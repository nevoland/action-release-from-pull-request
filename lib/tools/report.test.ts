import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, expect, test } from "vitest";

import { report } from "./report.ts";

const { stdout } = process;
const { write } = stdout;
let summary = "";
let output = "";

function tokenList(log: string): string[] {
  return [...log.matchAll(/^::stop-commands::(?<token>.+)$/gm)].map(
    (match) => match.groups?.token ?? "",
  );
}

beforeEach(() => {
  summary = join(mkdtempSync(join(tmpdir(), "summary-")), "summary.md");
  process.env.GITHUB_STEP_SUMMARY = summary;
  output = "";
  stdout.write = ((chunk: string | Uint8Array) => {
    output += String(chunk);
    return true;
  }) as typeof stdout.write;
});

afterEach(() => {
  stdout.write = write;
});

test("writes the text to the job summary", () => {
  report("### Release v1.2.3");
  expect(readFileSync(summary, "utf8")).toBe("### Release v1.2.3\n");
});

test("stops the workflow commands of the log around the text", () => {
  const text = "Notes\n::set-output name=version::9.9.9\r::warning::injected";
  report(text);
  const [token] = tokenList(output);
  expect(token).toMatch(
    /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/,
  );
  expect(output).toBe(`::stop-commands::${token}\n${text}\n::${token}::\n`);
});

test("uses a new token each time", () => {
  report("First");
  report("Second");
  const [first, second] = tokenList(output);
  expect(first).not.toBe(second);
});
