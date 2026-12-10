---
type: Reference
title: Home hub commands
description: Build, test, lint, budget, file-count, preview and deploy commands for oriz-blog-home.
tags: [commands, ci, deploy]
generated: { by: "Claude Code", at: "2026-12-11" }
---

# Home hub commands

Run all commands from the repo root with pnpm 12. Each command exits non-zero on failure.

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Install | `pnpm install --frozen-lockfile` | `Done in ...` |
| Type-check | `pnpm typecheck` | no output, exit 0 |
| Lint | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Format | `pnpm format` | `Fixed N files` or `No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  N passed (N)` |
| Build | `pnpm build` | `File count OK: N files in out/ (limit 19000).` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 300 KB gzip per page, N pages, max ... KB)` |
| File count | `pnpm check:files` | `File count OK: N files in out/ (limit 19000).` |
| Preview | `pnpm preview` | `Serving ... at http://127.0.0.1:4323/blog/home/` |
| Deploy | `pnpm deploy` | workers.dev URL |

## CI and deploy workflows

- `.github/workflows/ci.yml` runs install, typecheck, lint, test, build (including Pagefind and file-count
  check) and JS budget on pushes and pull requests to `main`.
- `.github/workflows/deploy.yml` runs the same checks on pushes to `main` and deploys to Cloudflare Workers
  using `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.
