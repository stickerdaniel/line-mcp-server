# AGENTS.md

> `CLAUDE.md` is a symlink to this file. Edit `AGENTS.md`.

`line-mcp` mirrors one personal LINE account into local SQLite and serves it to coding agents as an MCP server. A Node 24 daemon, run by launchd on macOS, by a systemd user unit on Linux and by a scheduled task on Windows, owns the only LINE session. Architecture and invariants: [`docs/architecture.md`](docs/architecture.md). Read it before changing session, sync, storage or tool code.

## Stack

Node 24 runs the TypeScript sources directly (type stripping) in development and tests. The npm package ships `dist/cli.js` and the `query` tool's runner `dist/query-runner.js`, which `bun run build` bundles from `src/` alone; every package in `dependencies` stays external, and the build fails when a bundle takes in anything outside `src/`. Bun is the package manager. LINE access goes through `@evex-dev/linejs` from npm, external like every dependency, the MCP server through `@prefecthq/fastmcp-ts`. When a dependency's behaviour matters, read its source at the version pinned in `bun.lock`.

## Invariants

- Tests never contact LINE. Each test gets its own temporary state root; the real state under `~/Library/Application Support/line-mcp`, `~/.local/share/line-mcp` or `%LOCALAPPDATA%\line-mcp` stays untouched.
- Live checks run only when the user asks for them, and only in the connected account's own chat, unless the user names another recipient and action.
- Reads never mutate LINE state: no read receipts and no E2EE key registration.
- Integer LINE IDs and revisions stay decimal strings end to end; MIDs and tokens stay opaque strings.
- Logs and tool results carry no tokens, keys, raw envelopes or message text outside the tool's own result data.

## Checks

`bun run verify` runs format, lint, type check and tests; CI runs the same steps, then `node evals/check.ts`, on Linux, macOS and Windows. A test asserts what a caller observes; one that checks POSIX-only behaviour skips on Windows with `it.skipIf(process.platform === 'win32')` and a one-line reason. Before committing, plant the fault the test guards against and watch it fail. A change to `src/query/surface.ts` changes what agents read about the archive: measure it with [`evals/`](evals/README.md), paired against `main`.

## Commits and pull requests

- Commit and PR title: `<type>(<scope>): <Subject>`, imperative, capitalized, subject under 50 characters. Scope is required unless none fits.
- One focused change per PR, squash-merged. Commits carry no co-author trailers; the Post No Bills check rejects them.
- PR bodies follow `.github/pull_request_template.md`.
- End PR bodies with `<Job> with <model> (<effort>) in <tool> via <host>.`
  Repeat `<job> with <model> (<effort>)` joined by `and` for each model that did a job.
  Example: `Implemented with Claude Opus 5.5 (xhigh) and reviewed with GPT-6 Pro (max) in Claude Code via T3 Code.`
  Effort is the run's reasoning setting. Read it for each model where the run reports it: the host's thread settings (T3 Code: `modelSelection`), launch flags, the environment (`$CLAUDE_EFFORT`), a subagent's definition or a delegate call. Humans are `Human`. Ask for other unknown values.

## Releasing

A `feat`, `fix` or breaking pull request adds `changelog.d/<PR number>.<type>.md` with one user-facing sentence of at most 90 characters; the Changelog check requires it.

`.github/workflows/release-pr.yml` keeps one pull request `chore(release): Release vX.Y.Z` open. It folds the fragments into `CHANGELOG.md` and runs `scripts/bump.ts`, which sets the version in `package.json` and both plugin manifests; a test keeps the three equal. The release stops when a fragment is left or the section is missing, and the GitHub Release takes its notes from the section. A maintainer's merge is the release approval. It runs `.github/workflows/release.yml`, which publishes to npm, tags the merge commit, creates the GitHub Release and comments thanks on outside authors' pull requests listed in the changelog. Merge no further release until that run is green. "Re-run all jobs" finishes a failed run, since every step skips what is already done; a failure that needs a code change ships with the next bump.
