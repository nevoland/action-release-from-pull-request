import { expect, test } from "vitest";

import { escapeCommandData } from "./escapeCommandData.ts";

test("keeps a single line without percent signs as it is", () => {
  expect(escapeCommandData("The title is not conventional.")).toBe(
    "The title is not conventional.",
  );
});

test("escapes percent signs, carriage returns and line feeds", () => {
  expect(
    escapeCommandData("100%\r\n::set-output name=version::9.9.9\rend\n"),
  ).toBe("100%25%0D%0A::set-output name=version::9.9.9%0Dend%0A");
});
