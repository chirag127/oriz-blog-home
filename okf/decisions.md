---
type: Policy
title: Home hub content decisions
description: Taxonomy, frontmatter contract, migration and YMYL rules for the oriz.in/blog/home/ hub.
tags: [blog, home, taxonomy, migration, ymyl]
generated: { by: "Claude Code", at: "2026-12-11" }
---

# Home hub content decisions

## Taxonomy

- Hub slug `/blog/home/` (taxonomy option A). Listing URLs are `/blog/home/<category>/<subcategory>/`.
- 8 categories: buying-selling, renting-societies, land-records, home-improvement, interiors-decor, gardening, farming, environment. Subcategories follow `blog16/taxonomy.md` (2026-12-10 research).
- Post URLs are flat inside the hub: `/blog/home/<slug>/`. Moving a post between subcategories never changes its URL. (Site stage, 2026-12-11: one Worker per hub with `base_path` `/blog/home` cannot serve `/blog/<slug>/`, so the hub prefix is part of the post URL. MDX links written as `/blog/<slug>/` are rewritten at build time.)

## Frontmatter contract

Every post has: `title`, `description`, `slug`, `hub: home`, `category`, `subcategory`, `tags`, `type` (pillar or supporting), `tldr` (written by hand, no AI in CI), `author: Chirag Singhal`, `published`, `updated`, `lastChecked`, `sources` (URLs), `ymyl`, `sensitive`. `sensitive: true` turns ads off on that page.

## MDX components used

`<Callout type title>`, `<Chart type title x y unit data>`, `<ToolLink app tool>`, and mermaid code blocks. The shell stage must provide these components. Tool slugs used and not yet confirmed to exist in the apps: money `rent-vs-buy`, `emi`, `income-tax`, `hra`, `capital-gains`, `solar-payback`; documents `ocr`, `pdf-merge`; dev-tools `unit-converter`.

## YMYL

- The hub is not YMYL as a whole. Each post sets `ymyl` itself (taxonomy option A). Property money, tax and law posts are `ymyl: true` and open with a "general information, not advice" callout and a last-checked date.
- Facts in posts are tagged [VERIFIED], [LIKELY] or [GUESS] inline where a number came only from secondary sources.

## Boundaries with other hubs

- Home owns transaction-level property posts: buying, stamp duty, RERA, title, property capital gains, rental income tax for landlords. The tax hub owns general rules (regimes, slabs, filing) and links here.
- Banking owns home-loan mechanics (resets, balance transfer, prepay vs invest). Invest owns REITs and fractional property. Gov owns benami and general law.
- Overlap to settle with the tax hub: `tax/income-tax/house-property` also exists. Recommended: tax keeps a short summary and links to `rental-income-tax-india-2025-act` as the canonical post.

## Migration (2026-12-11)

- Sources scanned: oriz-site library (134), oriz-site old blog (476 posts, 36 series), personal-finance-encyclopedia legacy (111). Only 4 library articles (the real-estate series) and their 4 legacy duplicates belong here.
- Result: 4 migrated (rewritten as standalone posts), 4 merged (into the buying pillar), 0 pending. See `migration.json`.
- Tax sections remapped to the Income-tax Act 2025: house property ss.20 to 22, TDS s.393(1) Table serial 2(ii) for rent and 3(i) for purchase, reinvestment exemption s.82.
- Old blog had no home-hub series. Home-server series go to tech; the home-loan tax part goes to tax.
