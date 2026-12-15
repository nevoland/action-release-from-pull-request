import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { beforeEach, expect, test } from "vitest";

import { writeOutputs } from "./writeOutputs.ts";

let file = "";

beforeEach(() => {
  file = join(mkdtempSync(join(tmpdir(), "outputs-")), "output");
  process.env.GITHUB_OUTPUT = file;
});

test("writes each output on its own line", () => {
  writeOutputs({ tag: "v1.2.3", title: "Bug fix: handle empty input" });
  expect(readFileSync(file, "utf8")).toBe(
    "tag=v1.2.3\ntitle=Bug fix: handle empty input\n",
  );
});

test.each(["a\nnotes-file=/proc/self/environ", "a\rb"])(
  "refuses a value on several lines, such as %j",
  (title) => {
    expect(() => writeOutputs({ tag: "v1.2.3", title })).toThrow(
      "The output title spans several lines, which would let it set other outputs.",
    );
    expect(() => readFileSync(file, "utf8")).toThrow("ENOENT");
  },
);
