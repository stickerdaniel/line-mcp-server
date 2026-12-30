# Contributing

Thanks for helping improve line-mcp. It holds a live LINE session and private chats, so a few rules are stricter than usual.

## Development

```bash
bun install
bun run verify
```

`verify` runs formatting, lint, the type check and the tests, the same steps as CI apart from its eval check (see Evals). It needs Node 24.18 or a later Node 24, or Node 26 or later, and Bun. The tests never contact LINE: each one runs against a fake upstream and its own temporary state root.

`bun run build` writes the npm package's `dist/cli.js` and `dist/query-runner.js`. `bun run smoke-pack` packs the package, installs it into a temporary prefix and runs `test/cli.test.ts`, `test/cli-tools.test.ts` and `test/service-e2e.test.ts` against the installed `line-mcp`, like the `package` CI job. `test/service-e2e.test.ts` installs the real LaunchAgent on macOS, the real systemd unit on Linux and the real scheduled task on Windows; these cases run only in CI with `LINE_MCP_E2E_SERVICE=1` and skip on a developer machine. A test that checks one service manager's command line runs only on that OS, since `install` picks the backend by platform; the backend tests in `test/service.test.ts` run every backend on every OS.

The skill runs `line-mcp` from PATH. To put this checkout's build there:

```bash
bun run build
npm link
```

The link runs `dist/cli.js`, so run `bun run build` again after a change.

## Test data

Use synthetic fixtures only: made-up MIDs, IDs, names and message text. Never commit anything taken from a real account, including tokens, keys, envelopes, archive rows, logs or screenshots.

## Evals

[`evals/`](../evals/README.md) measures how well an agent answers through the served tools, on synthetic worlds. It needs model access and costs tokens, so it is not part of `verify` or CI, apart from the type check and `node evals/check.ts`, which checks the rubrics and the served protocol without a model. Measure a change to `src/query/surface.ts` with it, paired against `main`.

## CLI and skill

The `line-mcp` tool commands and their flags come from the MCP tool schemas at runtime, so a tool change needs no CLI change. `plugins/line-mcp-server/skills/line-mcp/SKILL.md` is written by hand: when you add, rename or remove a tool, update its command list.

## Live checks

A change to session, sync or tool code may need a check against a real account. Run it only when the user asks for it, and only in the connected account's own chat, unless the user names another recipient and action.

## Releasing

The Release PR workflow keeps one pull request `chore(release): Release vX.Y.Z` open with the next version and the changelog of everything on `main`. Run the workflow with a version to release another one. A release needs at least one fragment, so add one such as `62.fix.md` to ship a dependency update. The checks of the pull request start after a maintainer closes and reopens it. Merge it to release. The Release workflow then verifies and packs the commit, tests the package on Linux, macOS and Windows, publishes it to npm, tags the commit, creates the GitHub Release with generated notes and thanks the outside authors of the listed pull requests with a comment there. Wait for that run to go green before merging another release. "Re-run all jobs" finishes a failed run, since every step skips what is already done; a failure that needs a code change ships with the next release.

npm trusts `release.yml` in the GitHub environment `npm` as a trusted publisher, so the repository holds no npm token.

## Pull requests

Keep PRs small and single-purpose, with a conventional title such as `fix(sync): Keep empty pages out of the page hash`. Describe the problem, the change, and how you verified it. A behaviour change needs a test that fails without it. The template's last line is the model attribution this repository requires of its own pull requests.
