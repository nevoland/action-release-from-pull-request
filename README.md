# Release from pull request

📦 GitHub Action that versions, tags, publishes and releases an npm package from the title and description of its merged pull requests.

- The pull request title, written as a [conventional commit](https://www.conventionalcommits.org) message, sets the version bump and the title of the GitHub release.
- The `# Release notes` section of the pull request description becomes the notes of the GitHub release.
- Every merge into the default branch, or into a maintenance branch, publishes a new version when its changes call for one.
- Nothing is ever committed: versions come from git tags, so the branches can stay protected.

## Usage

Add two workflows. The first one checks each pull request before it is merged. Make its job a required check in the branch ruleset, so that a pull request cannot be merged with an invalid title or missing release notes.

```yaml
name: Check package release

on:
  pull_request:
    types: [opened, edited, reopened, synchronize]
    branches: [main, "[0-9]*.x", "[0-9]*.[0-9]*.x"]

permissions:
  contents: read

concurrency:
  group: package-check-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  check:
    name: Title and release notes
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - uses: nevoland/action-release-from-pull-request@v1
        with:
          mode: check
```

The second one releases what was merged:

```yaml
name: Publish package

on:
  push:
    branches: [main, "[0-9]*.x", "[0-9]*.[0-9]*.x"]

permissions:
  contents: write
  id-token: write
  pull-requests: read

concurrency:
  group: package-${{ github.ref }}
  cancel-in-progress: false

jobs:
  publish:
    name: Publish package
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          registry-url: https://registry.npmjs.org
      - run: npm ci
      - run: npm test
      - uses: nevoland/action-release-from-pull-request@v1
        with:
          npm-token: ${{ secrets.NPM_TOKEN }}
```

### Requirements

- In release mode, check out the repository with `fetch-depth: 0`, so that its tags and history are available. Check mode only reads the pull request from the event, and needs no checkout.
- Set up Node 22.18 or later, which runs TypeScript files directly. Trusted publishing needs npm 11.5.1 or later, which recent releases of Node 24 and later include, but not Node 22.
- Give `actions/setup-node` the `registry-url` of the package registry.
- In release mode, grant `contents: write` (tag and release), `pull-requests: read`, and `id-token: write` for trusted publishing. Add `packages: write` to publish to GitHub Packages.
- If a ruleset protects `v*` tags, pass a token allowed to bypass it as `github-token`.

### Authentication

- **npm trusted publishing** (recommended): leave `npm-token` empty, and [register the publishing workflow](https://docs.npmjs.com/trusted-publishers) as a trusted publisher of the package on npmjs.com. npm then publishes with a short-lived token and provenance.
- **npm token**: pass an npm automation token as `npm-token`.
- **GitHub Packages**: set `registry-url` to `https://npm.pkg.github.com`, name the package after the repository owner (`@owner/name`), and pass `${{ github.token }}` as `npm-token`.

## Pull request conventions

### Title

The title follows the format `type(scope)!: description`, where the scope is optional and `!` marks a breaking change. The type sets the version bump and the label that starts the title of the GitHub release:

| Type                     | Release | Label                   |
| ------------------------ | ------- | ----------------------- |
| any type followed by `!` | major   | label of the type       |
| `feat`                   | minor   | New feature             |
| `fix`                    | patch   | Bug fix                 |
| `perf`                   | patch   | Performance improvement |
| `build`                  | none    | Build                   |
| `chore`                  | none    | Maintenance             |
| `ci`                     | none    | Continuous integration  |
| `docs`                   | none    | Documentation           |
| `refactor`               | none    | Refactoring             |
| `revert`                 | none    | Revert                  |
| `style`                  | none    | Code style              |
| `test`                   | none    | Tests                   |

Any other title fails the check.

The release title is the label, followed between parentheses by the scope and by "breaking change" for a breaking change, then by the description as written:

| Pull request title                      | Release title                                             |
| --------------------------------------- | --------------------------------------------------------- |
| `feat: add the timeout option`          | New feature: add the timeout option                       |
| `fix(parser): handle empty input`       | Bug fix (parser): handle empty input                      |
| `feat!: drop Node 20`                   | New feature (breaking change): drop Node 20               |
| `refactor(parser)!: rename the options` | Refactoring (parser, breaking change): rename the options |

A change is breaking when its title has `!`, or when its release notes mention `BREAKING CHANGE` or `BREAKING-CHANGE`.

### Release notes

The description holds a `# Release notes` section, which ends at the next level 1 heading:

```md
References issue #12.

# Release notes

Adds the `timeout` option to `fetchAll`.

## Migration

BREAKING CHANGE: `fetchAll` now rejects after 30 seconds by default.
```

- The section is required when the pull request releases a version, and may be omitted otherwise.
- HTML comments are removed, so a template can guide authors with comments: a section left untouched counts as empty.
- `BREAKING CHANGE` or `BREAKING-CHANGE` anywhere in the section releases a major version, whatever the title.
- Headings may use `##` and lower levels freely. Headings inside fenced code blocks are ignored.

The notes of the GitHub release are the notes of each pull request merged since the previous release, oldest first, each followed by the number of its pull request. Its title is the release title of the pull request with the highest version bump, the oldest one on a tie, followed by the number of the other releasing pull requests, such as "New feature: add the timeout option, and 2 more changes".

## Versions

The previous version is the highest `vX.Y.Z` tag reachable from the released commit, ignoring prereleases. Without such a tag, it is the `version` of `package.json`.

Keep `package.json` at `"version": "0.0.0"` with `"private": true`: the action sets the version and removes `private` in its own copy only, just before publishing. Nobody can then publish by mistake with `npm publish`. The package is built by its own lifecycle scripts, such as `prepare` or `prepack`, which `npm publish` runs after the version is set. To publish a scoped package publicly, set `"publishConfig": { "access": "public" }`.

### Maintenance branches

To fix an older version, create a maintenance branch from its tag, protect it like the default branch, and open pull requests against it:

```bash
git switch --create 1.x v1.4.2
git push --set-upstream origin 1.x
```

| Branch                       | Releases               | npm dist-tag    | GitHub release marked as latest |
| ---------------------------- | ---------------------- | --------------- | ------------------------------- |
| default branch               | major, minor and patch | `latest`        | yes                             |
| `N.x`, for example `1.x`     | minor and patch of `1` | `release-1.x`   | no                              |
| `N.M.x`, for example `1.2.x` | patch of `1.2`         | `release-1.2.x` | no                              |

A change that would leave the range of the branch, such as a `feat` pull request against `1.2.x`, fails the check.

## How a release runs

1. The action lists the commits since the previous tag, finds their merged pull requests, and combines their version bumps and release notes. Pull requests merged during a cancelled or failed run are therefore released by the next one.
2. It sets the version in `package.json`, and removes `private`.
3. It creates the `vX.Y.Z` tag on the released commit.
4. It creates a draft GitHub release on that tag, with the release title and notes.
5. It publishes the package with the dist-tag of the branch.
6. It publishes the GitHub release.

If a step fails before the package is published, the action deletes the tag and the draft release, so that the next run releases the same version. If publishing the GitHub release fails after the package is published, the draft release stays for you to publish by hand.

## Inputs

| Name           | Default               | Description                                                                                  |
| -------------- | --------------------- | -------------------------------------------------------------------------------------------- |
| `mode`         | `release`             | `release` publishes on push events. `check` validates a pull request on pull_request events. |
| `npm-token`    | empty                 | Token of the package registry. Leave empty to use npm trusted publishing.                    |
| `github-token` | `${{ github.token }}` | Token that reads the pull requests, creates the tag and creates the release.                 |

## Outputs

| Name          | Description                                                  |
| ------------- | ------------------------------------------------------------ |
| `version`     | Released version, empty when nothing is released.            |
| `tag`         | Tag of the released version, empty when nothing is released. |
| `dist-tag`    | npm dist-tag of the released version.                        |
| `release-url` | Address of the GitHub release, in release mode only.         |

In check mode, the outputs are empty. The job summary shows whether merging the pull request releases a major, minor or patch version, with its release title and notes. The exact version is computed when the pull request is merged, since it depends on the pull requests merged before.

## Development

- `nvm install`
- `npm install`
- `npm test` runs the linter, the type checker, the formatter check and the unit tests.
- `npm run dev:test` runs the unit tests on each change.
- `npm run release -- 1.2.3` publishes version 1.2.3 of the action: it tags the current commit with `v1.2.3`, moves the `v1` tag to it, and pushes both tags to `origin` at once. The version must be higher than the latest `v1.*.*` tag. The local tags only change once the push succeeds. It ends with the link to the GitHub page that creates the release of `v1.2.3`.

The action runs [`src/main.ts`](src/main.ts) with Node, without installing any dependency. It imports everything from `#lib`, which is [`lib/main.ts`](lib/main.ts). Each type, constant and function of `lib/` has its own file in `lib/types/`, `lib/constants/` and `lib/tools/`, and each tested function has its tests next to it. The `lib/types.ts`, `lib/constants.ts` and `lib/tools.ts` modules are generated by [`vite-plugin-module-list`](https://github.com/davidbonnet/vite-plugin-module-list) when the unit tests run, or with `npx vite-plugin-module-list`. Their imports keep the `.ts` extension, which Node needs to run them.
