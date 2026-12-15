import { readFileSync } from "node:fs";

import type { Event } from "#lib";
import { escapeCommandData, parseBranch, variable } from "#lib";

import { check } from "./check.ts";
import { preview } from "./preview.ts";
import { release } from "./release.ts";

async function run(): Promise<void> {
  const mode = process.env.INPUT_MODE || "release";
  const eventName = variable("GITHUB_EVENT_NAME");
  const event = JSON.parse(
    readFileSync(variable("GITHUB_EVENT_PATH"), "utf8"),
  ) as Event;
  if (mode !== "check" && mode !== "preview" && mode !== "release") {
    throw new Error(
      `The mode must be "check", "preview" or "release", not "${mode}".`,
    );
  }
  const pullRequest = event.pull_request;
  if (mode !== "release" && pullRequest === undefined) {
    throw new Error(
      `The ${mode} mode runs on pull_request events, not ${eventName} events.`,
    );
  }
  if (mode === "release" && eventName !== "push") {
    throw new Error(
      `The release mode runs on push events, not ${eventName} events.`,
    );
  }
  if (mode === "preview" && pullRequest !== undefined) {
    await preview(event, pullRequest);
    return;
  }
  const defaultBranch = event.repository.default_branch;
  const branchName =
    mode === "check" && pullRequest !== undefined
      ? pullRequest.base.ref
      : variable("GITHUB_REF_NAME");
  const branch = parseBranch(branchName, defaultBranch);
  if (branch === undefined) {
    throw new Error(
      `Releases are made from the default branch ${defaultBranch}, from maintenance branches named like 1.x or 1.2.x, or from prerelease branches named like 2.0.0-beta, not from ${branchName}.`,
    );
  }
  if (mode === "check" && pullRequest !== undefined) {
    await check(pullRequest, branch);
    return;
  }
  await release(event, branch);
}

try {
  await run();
} catch (error) {
  console.error(
    `::error::${escapeCommandData(error instanceof Error ? error.message : String(error))}`,
  );
  process.exitCode = 1;
}
