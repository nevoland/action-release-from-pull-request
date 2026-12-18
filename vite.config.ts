/// <reference types="vitest/config" />
import { resolve } from "node:path";

import { defineConfig } from "vite";
import moduleList from "vite-plugin-module-list";

export default defineConfig({
  plugins: [
    moduleList({
      mode: { extension: true, language: "ts", type: true },
      outputPath: resolve("lib/types.ts"),
      rootPath: resolve("lib/types"),
    }),
    moduleList({
      mode: { extension: true, language: "ts" },
      outputPath: resolve("lib/constants.ts"),
      rootPath: resolve("lib/constants"),
    }),
    moduleList({
      mode: { extension: true, language: "ts" },
      outputPath: resolve("lib/tools.ts"),
      rootPath: resolve("lib/tools"),
    }),
  ],
  test: {
    coverage: {
      exclude: [
        "lib/constants.ts",
        "lib/main.ts",
        "lib/tools.ts",
        "lib/types.ts",
      ],
      include: ["lib/**/*.ts"],
      reporter: ["text"],
      thresholds: {
        // Raised by `npm test` whenever coverage improves, toward a goal of 80%
        autoUpdate: true,
        branches: 88.21,
        functions: 87.4,
        lines: 88.23,
        statements: 87.5,
      },
    },
  },
});
