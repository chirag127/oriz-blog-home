# Oriz Home blog: agent instructions

Static Next.js 16 blog hub for `oriz.in/blog/home/` (Home, land and planet: property, renting, land
records, home improvement, interiors, gardening, farming and environment).

Read `okf/index.md` first. It links the architecture, commands and content decisions.

## Location

- Repository `chirag127/oriz-blog-home`, checked out as the submodule `hubs/oriz-blog-home` inside the blog umbrella `chirag127/oriz-guides`.
- `oriz-guides` is itself the `guides/` submodule of the top umbrella `chirag127/oriz-root` (home site, with `apps/` = `oriz-apps` and `kit/` = `oriz-kit`).
- Shared blog work (the `/blog/` index, `/blog/rss.xml`, redirects, cross-hub checks, taxonomy and blog rules, new-hub template) lives in `oriz-guides`, not here.
- This repo builds on its own. It reads no sibling folders; the `@chirag127/*` packages come from `vendor/` tarballs.
- Commit and push here first, then bump the pointer in `oriz-guides`.

## Stack

- Next.js 16.5.1 App Router with `output: 'export'`, `trailingSlash: true` and `basePath: '/blog/home'`.
- Build runs through webpack (`next build --webpack`), followed by Pagefind and the file-count check.
- React 19, Tailwind CSS 4 (`@tailwindcss/typography`) and shadcn/ui neutral theme via `@chirag127/layout`.
- Fumadocs (`fumadocs-core/toc`) powers the active right-sidebar table of contents.
- Shared kit packages (`@chirag127/layout`, `@chirag127/seo`, `@chirag127/consent`, `@chirag127/ads`) are
  vendored as tarballs in `vendor/` until published to npm.
- MDX compiled at build time (`@mdx-js/mdx`, `remark-gfm`, `valibot`, `yaml`). Recharts and Mermaid load
  lazily on scroll; glossary popovers use the native HTML Popover API with zero client JS.
- TypeScript strict, Biome, Vitest, Wrangler 4 (assets-only Worker, no `main` script).

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | no output, exit 0 |
| Lint and format check | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  N passed (N)` |
| Build | `pnpm build` | `File count OK: N files in out/ (limit 19000).` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 300 KB gzip per page, N pages, max ... KB)` |
| Local preview | `pnpm preview` | `Serving ... at http://127.0.0.1:4323/blog/home/` |
| Deploy | `pnpm deploy` | workers.dev URL |

## Rules

- Keep every page at or under 300 KB of gzipped first-load JS (`pnpm check:budget`).
- Keep total files in `out/` under 19,000 (`pnpm check:files`, Cloudflare Free cap is 20,000).
- Keep `BASE_PATH` in `lib/site.ts`, `next.config.mjs` and `assets.base_path` in `wrangler.jsonc` identical.
- Never add a `main` script or `run_worker_first: true` to `wrangler.jsonc`: static asset hits stay free.
- Posts with `sensitive: true` never render `AdsProvider` or any ad slot.
- Never add runtime AI calls to blog pages: TL;DR, related posts, glossary and FAQ JSON-LD are build-time.
- OKF v0.3 bundle in `okf/`. Update notes in place; never create `log.md` or mark notes deprecated.
