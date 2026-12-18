# Contributing

This document describes how to set up, test and release this project, along with the structure and conventions that keep its code simple, readable and scalable.

## Setup

- `nvm install`
- `npm install`
- Install the Oxc extension in your editor to format and fix files on save: the recommended extensions in VS Code, or [Oxc](https://zed.dev/extensions/oxc) in Zed

## Project structure

The action runs [`src/main.ts`](src/main.ts) with Node, without installing any dependency, as set up in [`action.yml`](action.yml). It continues with [`src/check.ts`](src/check.ts), [`src/release.ts`](src/release.ts) or [`src/preview.ts`](src/preview.ts) depending on the mode, and runs [`src/comment.ts`](src/comment.ts) to comment the previews.

Each kind of export of `lib/` has its own folder, with one export per file, named after it: `lib/tools/parseTitle.ts` exports the `parseTitle` function.

The `constants/`, `tools/` and `types/` folders each have a module with the same name next to them, such as `lib/tools.ts` for `lib/tools/`, which exports everything from their files. Modules outside a folder import from it, such as `import { TYPE_BUMP_MAP } from "../constants.ts"`. [vite-plugin-module-list](https://github.com/nevoland/vite-plugin-module-list) generates these modules, as set up in `vite.config.ts`, each time Vitest runs, as with `npm test` or `npm run dev:test`, or with `npx vite-plugin-module-list`: commit them with the files they list, but do not edit them.

- `action.yml`: the inputs, outputs and steps of the action
- `src/`: the scripts that the steps of the action run
  - `main.ts`: the entry point, which reads the event and runs the mode
  - `check.ts`, `release.ts` and `preview.ts`: the modes
  - `comment.ts`: comments the previews on their pull request
- `lib/`: the code that the scripts share
  - `main.ts`: the entry point, which exports everything from `types.ts`, `constants.ts` and `tools.ts`
  - `constants/`: constants, one per file
  - `tools/`: functions, one per file, with their tests next to them
  - `types/`: types, one per file
- `scripts/`: the scripts that npm scripts run, such as `release.ts`

The scripts import `lib/` from the `#lib` alias, set in the `imports` of `package.json`:

```ts
import { parseTitle } from "#lib";
```

Relative imports keep their `.ts` extension, as Oxlint requires, since Node runs the `.ts` files directly, without a build step. `npm run lint` checks the types with `tsconfig.json`, which covers `lib/`, `src/`, `scripts/` and the configuration files.

To add another kind of export, create its folder in `lib/` and add a `moduleList` entry for it in `vite.config.ts`, with `type: true` in its `mode` for types, then export it from `lib/main.ts`.

## Naming conventions

Variables, functions and types are named with whole words, such as `request` and `response` rather than `req` and `res`, apart from `props` and `id`. Oxlint also rejects names shorter than three characters, except a few such as `i` and `x`.

The parts of a name come in this order:

1. Action, for functions
2. Entity
3. Property of the entity (optional)
4. Collection suffix: none for a single value, `List` for an array, `Map` for a record

Examples:

- `formatUserName`: `format` (action) + `User` (entity) + `Name` (property)
- `USER_ROLE_LIST`: `USER` (entity) + `ROLE` (property) + `LIST` (suffix)

The entity is always in singular, so that searching for it finds every related name, even for collections: `userList`, not `users`. The collection suffix applies to everything that holds or returns an array or a record (`Record<string, …>`): variables, constants, functions and types.

### Files

- A module is named exactly like what it exports, case included: `parseTitle.ts`, `PullRequest.ts`, `TYPE_BUMP_MAP.ts`.
- A test file adds `.test` before the extension of the module it tests: `parseTitle.test.ts`.
- Other files and folders, such as entry points and scripts, are in lowercase, with words separated by dashes: `main.ts`, `src/check.ts`, `scripts/release.ts`.

### Functions

Function names are in camelCase, and usually start with a verb followed by what they act on: `parseTitle`, `extractReleaseNotes`. A function that converts a value into another is named after the value it returns, followed by `From` and the value it takes: `dateFromTimestamp`.

### Constants

Constant names are in uppercase snake case: `BUMP_LIST`, `TYPE_BUMP_MAP`.

### Types

Type names are in PascalCase, and start with the entity they relate to, followed by parts from the most general to the most specific: `PullRequest`, `PullRequestEdit`, `PullRequestHistory`.

### NPM scripts

NPM scripts are named after what they do, followed by their target and variant when they have one, separated by colons: `format:fix`, `lint:fix`, `setup:github`. Those that run one kind of tests are named `test:<kind>`, such as `test:unit` and its `test:unit:coverage` variant. `npm test` runs them with `npm run`, along with `lint` and `format`, rather than repeating their commands.

## Tests

The "Checks" workflow runs `npm test` (lint, format check and unit tests with coverage) when a pull request is opened, on every push to it, and in the merge queue of `main`, on the pull request combined with `main` and the pull requests queued before it (see [Repository setup](#repository-setup)). A new push cancels the run still in progress for the same pull request. When the pull request only changes Markdown files, `.vscode/`, `.zed/` or workflows other than its own (listed in `.github/actions/changes/action.yml`), it passes at once without testing. To run it again, use "Re-run all jobs" on its run or in the pull request's Checks tab.

### Unit tests

Unit tests run with [Vitest](https://vitest.dev), set up in the `test` section of `vite.config.ts`:

- `npm run test:unit` runs them once, without coverage.
- `npm run dev:test` runs them on each change. It updates their snapshots, as the Vitest extension recommended for VS Code also does: review snapshot changes before committing them.

A test file sits next to the module it tests, such as `lib/tools/extractReleaseNotes.test.ts`. Tests are declared with `test` at the root of the file: `describe` and `it` are not used, since the file already groups its tests, and each test name reads as a statement on its own, such as `test("removes HTML comments", …)`.

> [!IMPORTANT]
> Unit tests run in Node and never simulate a browser: no `jsdom` or `happy-dom` environment, neither in the configuration nor through a `// @vitest-environment` comment. In test files, Oxlint rejects any environment comment, along with imports of `jsdom`, `happy-dom` and similar packages. A simulated DOM is incomplete and differs from real browsers.

### Coverage

`npm test` runs the unit tests through `npm run test:unit:coverage`, which measures the line, function, branch and statement coverage of `lib/`, and fails when one falls below its threshold in `vite.config.ts`. When coverage improves, it raises those thresholds: commit them with your change. The goal is 80%. When a change has to lower coverage, lower the thresholds in the same pull request.

## Release

`npm run release -- 1.2.3` publishes version 1.2.3 of the action: it tags the current commit with `v1.2.3`, moves the `v1` tag to it, and pushes both tags to `origin` at once. The version must be higher than the latest `v1.*.*` tag. The local tags only change once the push succeeds. It ends with the link to the GitHub page that creates the release of `v1.2.3`: write its notes from the `# Release notes` sections of the pull requests merged since the previous version.

A breaking change needs a new major version, such as `npm run release -- 2.0.0`, which creates the `v2` tag and leaves `v1` where it is, for the workflows that still use it. Once `npm run setup:github` has run, only admins can create, move or delete `v*` tags, and therefore release (see [Repository setup](#repository-setup)).

To fix an older major version, have an admin create a maintenance branch from its tag (`git switch --create 1.x v1.4.2`, then push it), open pull requests against it, and release from it: the `maintenance` and `reviews` rulesets cover `X.x` and `X.Y.x` branches, which only admins can create or delete. A pull request into such a branch merges only when it is up to date with it: use "Update branch" when it falls behind.

## Dependencies

Dependabot looks every week for versions released at least 3 days earlier (its default), and opens pull requests: for npm, one with every minor and patch update and one per major update; for GitHub Actions, one with every update. Security updates skip the wait. The "Update Node" workflow checks every day for a newer Node long-term support release, and opens a pull request that moves `.nvmrc` to it, along with `@types/node` when the major changes. They join the merge queue on their own once the required check passes, without the approval that other pull requests need. They need no release, since the action installs no dependency: they only change the tools and workflows of this repository.

- To skip an update, close its pull request: Dependabot skips that version, and "Update Node" waits for the next release. Closing a grouped pull request skips nothing: comment `@dependabot ignore <dependency>` on it instead, optionally followed by `major version`, `minor version` or `patch version`.
- To take an update over, push to its pull request: it still merges on its own once the check passes, without approval.
- To retry an update, use "Re-run failed jobs" on its failed run, or comment `@dependabot recreate` on a Dependabot pull request.

Nobody gets notified when the checks of an automated pull request fail, since a bot started them: look at the open pull requests now and then, as Dependabot also pauses itself when its pull requests stay untouched for 90 days.

Nothing merges on its own until the `nevoland` GitHub App exists (see [Repository setup](#repository-setup)) and `npm run setup:github` has run. The `nevoland` app can write code and workflow files in every repository it is installed on, and, in those whose rulesets let it bypass them, merge without approval. Every repository's workflows in the `nevoland` organization can read the app's private key, so anyone who can push a workflow to one of them can do the same.

## Repository setup

Run `npm run setup:github`, as a repository admin, once and after each change to the JSON files of `.github`. It runs [setup-github](https://github.com/nevoland/setup-github), which makes the repository match them: it prints each change, skips what already matches, and deletes the rulesets that have no file in `.github/rulesets`, including those added on github.com. It uses the token of the [GitHub CLI](https://cli.github.com), unless `GH_TOKEN` or `GITHUB_TOKEN` is set (see [Access](https://github.com/nevoland/setup-github#access)).

`.github/rulesets` holds four rulesets, which admins can bypass. The `main` ruleset covers the default branch, the `maintenance` ruleset the maintenance branches, and the `reviews` ruleset both. `main` and `maintenance` require the "Lint and unit tests" check from GitHub Actions only: its `integration_id`, 15368, is the identifier of the GitHub Actions app, so change it if the check moves to another service. They also block force pushes, and let only admins create or delete these branches. They make sure that each commit was tested as it lands, so that `npm run release` tags tested commits (see [Release](#release)):

- `main` requires a merge queue. "Merge when ready" adds an approved pull request to it, and the queue squash merges it once the required check passes on the pull request combined with `main` and the pull requests queued before it, up to five at a time. The workflow behind this check also runs on `merge_group` events for this, and a check that reports nothing within 60 minutes counts as failed. GitHub offers merge queues to public repositories owned by an organization, such as this one.
- `maintenance` requires pull requests to be up to date with their branch instead, since GitHub refuses a merge queue in a ruleset whose branch names have wildcards.

The `reviews` ruleset requires a pull request, squash merged once one reviewer approves it and its conversations are resolved. It exempts the `nevoland` GitHub App so that the updates the app merges skip the approval (see [Dependencies](#dependencies)): with an `always` bypass, auto-merge would still wait for the approval, and the checks stay in `main` and `maintenance` since an exemption covers a whole ruleset. It names the app by its slug (`"actor_slug": "{owner}"`) rather than by its identifier, which differs per owner. The `tags` ruleset lets only admins create, move or delete `v*` tags, which `npm run release` pushes (see [Release](#release)). Unlike in the repositories that publish packages, the app cannot bypass it: no workflow creates tags here, and the release workflows of the repositories that use the action run the commit that its `v1` tag points to.

`.github/repository-settings.json` sets squash merges only, merged branches deleted, auto-merge, Dependabot security updates and a read-only default workflow token (declare `permissions:` in new workflows). The `nevoland` GitHub App comes from `setup-github --bots`, run in the repository that keeps the bot files of the `nevoland` organization (see [Bots](https://github.com/nevoland/setup-github#bots)): until it exists, `npm run setup:github` stops, since the `reviews` ruleset names it.
