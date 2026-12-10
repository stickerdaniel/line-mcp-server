# Changelog

Entries start with 0.5.0. Earlier releases list their changes on the [releases page](https://github.com/stickerdaniel/line-mcp-server/releases).

<!-- towncrier release notes start -->

## 0.5.0 (2026-12-11)

### Breaking Changes

- Node 25 is no longer supported. Use Node 24.18 or a later Node 24, or Node 26 or later. ([#64](https://github.com/stickerdaniel/line-mcp-server/pull/64))

### Bug Fixes

- A stop request no longer fails with `lock_failed` while the daemon closes its lock port. ([#68](https://github.com/stickerdaniel/line-mcp-server/pull/68))
