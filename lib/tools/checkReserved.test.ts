import { expect, test } from "vitest";

import { checkReserved } from "./checkReserved.ts";
import { parseBranch } from "./parseBranch.ts";

const main = { distTag: "latest", name: "main" };

function branches(...names: string[]) {
  return names
    .map((name) => parseBranch(name, "main"))
    .filter((branch) => branch !== undefined);
}

test.each(["1.4.4", "1.5.0"])(
  "lets main release %s before 2.0.0-beta",
  (version) => {
    expect(() =>
      checkReserved("1.4.3", version, main, branches("main", "2.0.0-beta")),
    ).not.toThrow();
  },
);

test("prevents main from releasing the prepared version", () => {
  expect(() =>
    checkReserved("1.4.3", "2.0.0", main, branches("main", "2.0.0-beta")),
  ).toThrow(
    "Branch 2.0.0-beta prepares version 2.0.0, so main cannot release 2.0.0 before it. Retarget the pull request to 2.0.0-beta, or, to release 2.0.0 from main now, first rename 2.0.0-beta to 3.0.0-beta, then merge main into it.",
  );
});

test("prevents main from releasing past a prepared minor version", () => {
  expect(() =>
    checkReserved("1.4.3", "1.5.0", main, branches("1.5.0-beta")),
  ).toThrow("first rename 1.5.0-beta to 1.6.0-beta");
});

test("ignores the versions that main already passed", () => {
  const maintenance = parseBranch("1.x", "main") ?? main;
  expect(() =>
    checkReserved("2.3.0", "2.4.0", main, branches("1.5.0-beta")),
  ).not.toThrow();
  expect(() =>
    checkReserved("1.4.3", "1.5.0", maintenance, branches("1.5.0-beta")),
  ).toThrow("so 1.x cannot release 1.5.0 before it");
});

test("lets a promotion release its own version", () => {
  expect(() =>
    checkReserved(
      "1.5.0",
      "2.0.0",
      main,
      branches("2.0.0-rc", "3.0.0-alpha"),
      "2.0.0",
    ),
  ).not.toThrow();
});
