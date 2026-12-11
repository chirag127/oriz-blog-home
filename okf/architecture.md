---
type: Architecture
title: Home hub site architecture
description: How oriz-blog-home builds a static Next.js 16 export for /blog/home/ and serves it from an assets-only Cloudflare Worker.
tags: [architecture, nextjs, fumadocs, cloudflare, mdx, pagefind]
generated: { by: "Claude Code", at: "2026-12-11" }
---

# Home hub site architecture

## Base path and routing

- `next.config.mjs` sets `output: 'export'`, `trailingSlash: true` and `basePath: '/blog/home'`.
- `wrangler.jsonc` sets `assets.base_path: '/blog/home'`, `not_found_handling: '404-page'`,
  `html_handling: 'auto-trailing-slash'` and `run_worker_first: false`, with no `main` script.
- `app/page.tsx` is the hub home (`/blog/home/`).
- `app/[...path]/page.tsx` (`dynamicParams = false`) renders every flat post URL (`/blog/home/<slug>/`),
  category listing (`/blog/home/<category>/`), subcategory listing (`/blog/home/<category>/<subcategory>/`),
  and pagination pages (`/page/2/`, and so on).
- `app/sitemap.ts` and `app/llms.txt/route.ts` are force-static routes using `@chirag127/seo`. `robots.txt`
  lives on the root `oriz.in` Worker.

## Layout and UI

- Root layout (`app/layout.tsx`) loads `@chirag127/layout` via `SiteShell` (server) and `DocsShell` (client):
  non-sticky header with global `oriz.in` sections, Ctrl+K Pagefind search, settings gear and theme toggle;
  left sidebar with active categories and subcategories (phone drawer below 1024px); footer with privacy
  choices button.
- Layout 0.2.1: the desktop sidebar collapses to a 56 px icon rail (state kept in `localStorage` key
  `oriz:sidebar-collapsed`). Hover or keyboard focus peeks a 256 px overlay without moving `main`.
  Tooltips are Base UI and load in their own chunk. Delete `.next` before a build after a kit upgrade,
  or stale CSS can break the rail.
- Post pages (`components/blog/PostView.tsx`) render breadcrumbs, header metadata (author, updated, last
  checked, reading time), build-time TL;DR, an in-content collapsible table of contents, the MDX body,
  sources, pillar/supporting links, build-time related posts, and a right-sidebar active TOC powered by
  `fumadocs-core/toc`.
- Consent (`@chirag127/consent`) runs in the root layout. Ads (`@chirag127/ads`) mount per page via
  `PageAds` so any post with `sensitive: true` omits `AdsProvider` completely.

## MDX pipeline and client bundles

- `lib/posts.ts` loads `content/<category>/<subcategory>/<slug>.mdx`, validates frontmatter with `valibot`
  and `yaml`, enforces folder-to-taxonomy matching and computes word counts, reading time, pillar links and
  related posts at build time.
- `lib/mdx.ts` compiles MDX at build time with `@mdx-js/mdx` and `remark-gfm`, extracting headings and
  question-heading FAQs (for `FAQPage` JSON-LD), rewriting `mermaid` code fences to `<Mermaid />`,
  rewriting local `/blog/<slug>/` links and wrapping the first mention of each glossary term in `<Term />`.
- `<Term />` uses the native HTML Popover API (zero client JS). `<Chart />` dynamically imports Recharts
  and `<Mermaid />` dynamically imports Mermaid only when scrolled near the viewport.
- Pagefind indexes `out/` (only `<article data-pagefind-body>`) into `out/pagefind/`.
