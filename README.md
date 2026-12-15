# Release from pull request

📦 GitHub Action that versions, tags, publishes and releases an npm package from the title and description of its merged pull requests.

- The pull request title, written as a [conventional commit](https://www.conventionalcommits.org) message, sets the version bump and the title of the GitHub release.
- The `# Release notes` section of the pull request description becomes the notes of the GitHub release.
- Every merge into the default branch, or into a maintenance branch, publishes a new version when its changes call for one.
- A branch named after the version it prepares, such as `2.0.0-beta`, publishes prereleases of that version, while the default branch keeps releasing stable versions.
- The `preview` label on an open pull request publishes installable previews of it.
- Nothing is ever committed: versions come from git tags, so the branches can stay protected.

## Usage

Add two workflows. The first one checks each pull request before it is merged. Make its job a required check in the branch ruleset, so that a pull request cannot be merged with an invalid title or missing release notes.

```yaml
name: Check package release

on:
  pull_request:
    types: [opened, edited, reopened, synchronize]
    branches:
      - main
      - "[0-9]*.x"
      - "[0-9]*.[0-9]*.x"
      - "[0-9]*.[0-9]*.[0-9]*-alpha"
      - "[0-9]*.[0-9]*.[0-9]*-beta"
      - "[0-9]*.[0-9]*.[0-9]*-rc"

permissions:
  contents: read
  pull-requests: read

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
    branches:
      - main
      - "[0-9]*.x"
      - "[0-9]*.[0-9]*.x"
      - "[0-9]*.[0-9]*.[0-9]*-alpha"
      - "[0-9]*.[0-9]*.[0-9]*-beta"
      - "[0-9]*.[0-9]*.[0-9]*-rc"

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

To publish previews of open pull requests, add the third workflow of [Previews](#previews).

### Requirements

- In release mode, check out the repository with `fetch-depth: 0`, so that its tags and history are available. Check mode needs no checkout: it reads the pull request from the event, and the branches, tags, pull requests and `package.json` version of the repository from the GitHub API, with `contents: read` and `pull-requests: read`.
- Set up Node 22.18 or later, which runs TypeScript files directly. Trusted publishing needs npm 11.5.1 or later, which recent releases of Node 24 and later include, but not Node 22.
- Give `actions/setup-node` the `registry-url` of the package registry.
- In release mode, grant `contents: write` (tag, release, and permissions of the accounts that edit a pull request after its merge), `pull-requests: read`, and `id-token: write` for trusted publishing. Add `packages: write` to publish to GitHub Packages.
- If a ruleset protects `v*` tags, pass a token allowed to bypass it as `github-token`.

### Authentication

- **npm trusted publishing** (recommended): leave `npm-token` empty, and [register the publishing workflow](https://docs.npmjs.com/trusted-publishers) as a trusted publisher of the package on npmjs.com. npm then publishes with a short-lived token and provenance.
- **npm token**: pass an npm automation token as `npm-token`.
- **GitHub Packages**: set `registry-url` to `https://npm.pkg.github.com`, scope the `name` in `package.json` with the repository owner, like `@owner/name`, and pass `${{ github.token }}` as `npm-token`.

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

A change that would leave the range of the branch, such as a `feat` pull request against `1.2.x`, fails the check. Branches named after a version and a channel publish prereleases, as described in [Preparing a new version](#preparing-a-new-version).

### Preparing a new version

To publish prereleases of the next version to early adopters, create a branch named after that version and a channel, `alpha`, `beta` or `rc`, such as `2.0.0-beta`. Protect it like the default branch, and open pull requests against it. The branch name sets the version: each merge that releases publishes the next prerelease of that version, such as `2.0.0-beta.3`, on the npm dist-tag of the channel, with a GitHub release marked as a prerelease.

Renaming the branch on GitHub moves it to another channel, such as from `2.0.0-beta` to `2.0.0-rc`, or to another version, such as from `1.5.0-beta` to `2.0.0-beta`. GitHub retargets the open pull requests, and the pull requests already merged keep counting. A pull request from the prerelease branch into the default branch, the promotion, releases the prepared version, with the notes of every pull request merged into the prerelease branch, whatever the merge method.

In the diagrams below, each commit is a merged pull request, labeled with its number and type, and each tag shows the published version with its npm dist-tag. A rename shows as the line moving to a new lane, while it stays the same branch on GitHub.

#### Preparing a major version

```mermaid
gitGraph
  commit id: "#20 fix" tag: "1.4.3 (latest)"
  branch "2.0.0-beta" order: 1
  commit id: "#21 feat!" tag: "2.0.0-beta.1 (beta)"
  checkout main
  commit id: "#22 feat" tag: "1.5.0 (latest)"
  checkout "2.0.0-beta"
  merge main id: "#23 sync"
  commit id: "#24 fix" tag: "2.0.0-beta.2 (beta)"
  branch "2.0.0-rc" order: 2
  commit id: "#25 fix" tag: "2.0.0-rc.1 (rc)"
  checkout main
  merge "2.0.0-rc" id: "#26 promotion" tag: "2.0.0 (latest)"
```

1. Create the branch `2.0.0-beta` from `main`.
2. Open the pull requests for 2.0.0 against it, breaking or not. Each merge that releases publishes `2.0.0-beta.N` on the npm dist-tag `beta`, whatever its version bump.
3. Fixes and features for the current users keep targeting `main`, which releases `1.5.0`. A breaking change against `main` fails its check while `2.0.0-beta` exists: it belongs to 2.0.0.
4. A pull request from `main` into `2.0.0-beta` brings those changes in. It releases nothing by itself.
5. For release candidates, rename the branch `2.0.0-rc`. The next merge publishes `2.0.0-rc.1` on the npm dist-tag `rc`.
6. To ship, merge a pull request from `2.0.0-rc` into `main`, titled for example `chore: release 2.0.0`. It releases `2.0.0` on the npm dist-tag `latest`, and its check already says so.

#### Preparing a minor version

```mermaid
gitGraph
  commit id: "#20 fix" tag: "1.4.3 (latest)"
  branch "1.5.0-beta" order: 1
  commit id: "#21 feat" tag: "1.5.0-beta.1 (beta)"
  checkout main
  commit id: "#22 fix" tag: "1.4.4 (latest)"
  checkout "1.5.0-beta"
  merge main id: "#23 sync"
  commit id: "#24 feat" tag: "1.5.0-beta.2 (beta)"
  branch "1.5.0-rc" order: 2
  commit id: "#25 fix" tag: "1.5.0-rc.1 (rc)"
  checkout main
  merge "1.5.0-rc" id: "#26 promotion" tag: "1.5.0 (latest)"
```

1. Create the branch `1.5.0-beta` from `main`.
2. Open the pull requests for 1.5.0 against it. Each merge that releases publishes `1.5.0-beta.N` on the npm dist-tag `beta`. A breaking change fails its check: if one turns out to be needed, rename the branch `2.0.0-beta`, and the next merge publishes `2.0.0-beta.1`.
3. Only fixes target `main`, which releases `1.4.4`. A feature against `main` fails its check while `1.5.0-beta` exists, since it would release `1.5.0` without the beta: it goes into `1.5.0-beta`.
4. Bring the fixes in, rename the branch `1.5.0-rc`, and promote it as for a major version, which releases `1.5.0`.

#### Preparing the next major version during a prerelease

```mermaid
gitGraph
  commit id: "#30 fix" tag: "1.4.4 (latest)"
  branch "2.0.0-beta" order: 1
  commit id: "#31 feat!" tag: "2.0.0-beta.1 (beta)"
  branch "3.0.0-alpha" order: 3
  commit id: "#32 feat!" tag: "3.0.0-alpha.1 (alpha)"
  checkout "2.0.0-beta"
  commit id: "#33 fix" tag: "2.0.0-beta.2 (beta)"
  checkout "3.0.0-alpha"
  merge "2.0.0-beta" id: "#34 sync"
  checkout "2.0.0-beta"
  branch "2.0.0-rc" order: 2
  commit id: "#35 fix" tag: "2.0.0-rc.1 (rc)"
  checkout "3.0.0-alpha"
  branch "3.0.0-beta" order: 4
  commit id: "#36 feat" tag: "3.0.0-beta.1 (beta)"
  checkout main
  merge "2.0.0-rc" id: "#37 promotion" tag: "2.0.0 (latest)"
  checkout "3.0.0-beta"
  merge main id: "#38 sync"
  branch "3.0.0-rc" order: 5
  commit id: "#39 fix" tag: "3.0.0-rc.1 (rc)"
  checkout main
  merge "3.0.0-rc" id: "#40 promotion" tag: "3.0.0 (latest)"
```

1. While `2.0.0-beta` runs, create `3.0.0-alpha` from it. Breaking changes for 3.0.0 publish `3.0.0-alpha.N` on the npm dist-tag `alpha`, and pull requests from `2.0.0-beta` bring the 2.0.0 work in.
2. Once `2.0.0-beta` becomes `2.0.0-rc`, the `beta` channel is free: rename `3.0.0-alpha` to `3.0.0-beta`. Before that, its pull requests would fail their check, so that `npm install <name>@beta` always means one version.
3. `2.0.0` ships first: a promotion of the 3.0.0 line before it fails its check. The 3.0.0 line then brings `main` in, and ships the same way.
4. The notes of the 3.0.0 line only list its own pull requests.

#### Rules

The checks of the pull requests enforce these rules before merging, and the releases enforce them again:

- A prerelease branch only takes the changes its version allows: `2.0.0-beta` takes any change, `1.5.0-beta` no breaking change, and `1.4.4-rc` only fixes.
- Its version is not released yet, and follows the highest lower version among the released versions and the versions of the other prerelease branches: after `1.4.4`, a branch prepares `1.4.5`, `1.5.0` or `2.0.0`, and `3.0.0-alpha` may follow `2.0.0-beta`.
- A prerelease branch reserves its version: no other branch releases it, or a higher one, before its promotion.
- A channel carries one version at a time: `3.0.0-beta` cannot exist beside `2.0.0-beta`.
- A version never goes back to a lower channel: after `2.0.0-rc.1`, `2.0.0-beta` publishes no more prereleases.
- A promotion releases the version that follows the latest version of the branch it is merged into: `3.0.0-rc` cannot be promoted before `2.0.0` is released.

## Previews

To try a pull request before merging it, add the `preview` label to it. Each push to the pull request then publishes a preview of the package on the npm dist-tag of the pull request, such as `pr-12`, and a comment on the pull request tells how to install it:

```bash
npm install my-package@pr-12
```

- A preview is built from the pull request merged into its base branch at the time of the push. After the base branch moves, the next push, or "Update branch", publishes a preview on top of it.
- Its version, such as `0.0.0-pr.12.3`, predicts no release: what merging the pull request releases depends on the pull requests merged before it. No version range selects it, so it is installed with its dist-tag or its exact version.
- Removing the label, or closing the pull request, removes the dist-tag. Each preview stays installable by its exact version.
- Previews create no git tag and no GitHub release.
- Only pull requests from branches of the repository publish previews, since pull requests from forks get no publishing rights.

Create the label once:

```bash
gh label create preview --description "Publish previews of this pull request" --color 0E8A16
```

If the repository already has a `preview` label with another meaning, such as preview deployments, rename that one first, since this label publishes packages.

Then add this workflow:

```yaml
name: Preview package

on:
  pull_request:
    types: [opened, reopened, synchronize, labeled, unlabeled, closed]

permissions:
  contents: read
  id-token: write
  pull-requests: write

jobs:
  preview:
    name: Preview package
    # Other labels neither run the job nor cancel a running preview.
    if: >-
      github.event.pull_request.head.repo.full_name == github.repository &&
      (github.event.label.name == 'preview' ||
      (github.event.action != 'labeled' &&
      github.event.action != 'unlabeled' &&
      contains(github.event.pull_request.labels.*.name, 'preview')))
    concurrency:
      group: package-preview-${{ github.event.pull_request.number }}
      cancel-in-progress: true
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          # A closed pull request may have no merge commit left to build.
          ref: ${{ github.event.action == 'closed' && github.event.pull_request.base.sha || '' }}
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          registry-url: https://registry.npmjs.org
      - run: npm ci
      - uses: nevoland/action-release-from-pull-request@v1
        with:
          mode: preview
          npm-token: ${{ secrets.NPM_TOKEN }}
```

With npm trusted publishing, register this workflow as another trusted publisher of the package, and allow npm dist-tag on it, which removing the dist-tags needs, with npm 11.21 or later.

## How a release runs

1. The action lists the commits since the previous tag, finds the pull requests merged in the repository that brought them, and combines their version bumps and release notes. Pull requests merged during a cancelled or failed run are therefore released by the next one.

   The release stops if someone who cannot write to the repository, such as the author of a pull request from a fork, edited the title or description of one of these pull requests after its merge, since nobody reviewed that text. Someone who can write to the repository then checks the title or description, changes it to accept it, since saving it unchanged records no edit, and reruns the workflow. A bot that updates a pull request it opened, such as Dependabot or Renovate, does not stop the release. Check mode cannot read the permissions of the repository, so only the release stops.

2. It sets the version in `package.json`, and removes `private`.
3. It creates the `vX.Y.Z` tag on the released commit.
4. It creates a draft GitHub release on that tag, with the release title and notes, marked as a prerelease when it comes from a prerelease branch.
5. It publishes the package with the dist-tag of the branch.
6. It publishes the GitHub release.

If a step fails before the package is published, the action deletes the tag and the draft release, so that the next run releases the same version. If publishing the GitHub release fails after the package is published, the draft release stays for you to publish by hand.

## Inputs

| Name           | Default               | Description                                                                                                                                                         |
| -------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`         | `release`             | `release` publishes on push events. `check` validates a pull request on pull_request events. `preview` publishes previews of a pull request on pull_request events. |
| `npm-token`    | empty                 | Token of the package registry. Leave empty to use npm trusted publishing.                                                                                           |
| `github-token` | `${{ github.token }}` | Token that reads the pull requests, creates the tag, creates the release and comments the previews.                                                                 |

## Outputs

| Name          | Description                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| `version`     | Released or preview version, empty when nothing is published.                 |
| `tag`         | Tag of the released version, empty when nothing is released and for previews. |
| `dist-tag`    | npm dist-tag of the released or preview version.                              |
| `prerelease`  | `true` for a prerelease from a prerelease branch, in release mode only.       |
| `release-url` | Address of the GitHub release, in release mode only.                          |

In check mode, the outputs are empty. The job summary shows whether merging the pull request releases a major, minor or patch version, with its release title and notes. The exact version is computed when the pull request is merged, since it depends on the pull requests merged before. Against a prerelease branch, the summary shows the prerelease that merging publishes; for a promotion, the prepared version with the notes of all the pull requests it carries.

## Development

- `nvm install`
- `npm install`
- `npm test` runs the linter, the type checker, the formatter check and the unit tests.
- `npm run dev:test` runs the unit tests on each change.
- `npm run release -- 1.2.3` publishes version 1.2.3 of the action: it tags the current commit with `v1.2.3`, moves the `v1` tag to it, and pushes both tags to `origin` at once. The version must be higher than the latest `v1.*.*` tag. The local tags only change once the push succeeds. It ends with the link to the GitHub page that creates the release of `v1.2.3`.

The action runs [`src/main.ts`](src/main.ts) with Node, without installing any dependency. It continues with [`src/check.ts`](src/check.ts), [`src/release.ts`](src/release.ts) or [`src/preview.ts`](src/preview.ts) depending on the mode, and runs [`src/comment.ts`](src/comment.ts) to comment the previews. It imports everything from `#lib`, which is [`lib/main.ts`](lib/main.ts). Each type, constant and function of `lib/` has its own file in `lib/types/`, `lib/constants/` and `lib/tools/`, and each tested function has its tests next to it. The `lib/types.ts`, `lib/constants.ts` and `lib/tools.ts` modules are generated by [`vite-plugin-module-list`](https://github.com/davidbonnet/vite-plugin-module-list) when the unit tests run, or with `npx vite-plugin-module-list`. Their imports keep the `.ts` extension, which Node needs to run them.
