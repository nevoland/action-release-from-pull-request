import { expect, test } from "vitest";

import { parseBranch } from "./parseBranch.ts";

test("releases the default branch as latest", () => {
  expect(parseBranch("main", "main")).toEqual({
    distTag: "latest",
    name: "main",
  });
});

test("releases a major maintenance branch", () => {
  expect(parseBranch("1.x", "main")).toEqual({
    distTag: "release-1.x",
    major: 1,
    minor: undefined,
    name: "1.x",
  });
});

test("releases a minor maintenance branch", () => {
  expect(parseBranch("1.2.x", "main")).toEqual({
    distTag: "release-1.2.x",
    major: 1,
    minor: 2,
    name: "1.2.x",
  });
});

test("releases a prerelease branch of a major version without limits", () => {
  expect(parseBranch("2.0.0-beta", "main")).toEqual({
    distTag: "beta",
    major: undefined,
    minor: undefined,
    name: "2.0.0-beta",
    prerelease: { channel: "beta", version: "2.0.0" },
  });
});

test("limits a prerelease branch of a minor version to its major version", () => {
  expect(parseBranch("1.5.0-alpha", "main")).toEqual({
    distTag: "alpha",
    major: 1,
    minor: undefined,
    name: "1.5.0-alpha",
    prerelease: { channel: "alpha", version: "1.5.0" },
  });
});

test("limits a prerelease branch of a patch version to its minor version", () => {
  expect(parseBranch("1.4.4-rc", "main")).toEqual({
    distTag: "rc",
    major: 1,
    minor: 4,
    name: "1.4.4-rc",
    prerelease: { channel: "rc", version: "1.4.4" },
  });
});

test.each([
  "develop",
  "master",
  "v1.x",
  "1.2.3",
  "1.x.x",
  "2.0.0-next",
  "2.0.0-beta.1",
  "02.0.0-beta",
  "v2.0.0-beta",
])("does not release %s", (name) => {
  expect(parseBranch(name, "main")).toBeUndefined();
});
