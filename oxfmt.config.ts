import { defineConfig } from "oxfmt";

export default defineConfig({
  ignorePatterns: [
    ".cache/",
    ".nova/",
    ".vscode/",
    ".zed/",
    "coverage/",
    "node_modules/",
  ],
  printWidth: 80,
  sortImports: {},
  sortPackageJson: false,
});
