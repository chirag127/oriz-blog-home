---
okf_version: "0.3"
title: Oriz blog home hub knowledge
description: Content layout, frontmatter contract, migration record and decisions for the Home, land and planet blog hub at oriz.in/blog/home/.
license: "MIT"
---

# Oriz blog home hub knowledge

- [Decisions](decisions.md): taxonomy, URL rules, frontmatter fields, migration scope, YMYL handling and hub boundaries.
- [Architecture](architecture.md): static export, base path, routes, layout, MDX pipeline and lazy bundles.
- [Commands](commands.md): build, test, lint, budget, file count, preview, CI and deploy.

## Layout

- Repository `chirag127/oriz-blog-home`, a submodule at `hubs/oriz-blog-home` in the blog umbrella `chirag127/oriz-guides`, which is the `guides/` submodule of the top umbrella `chirag127/oriz-root` (moved there 2026-12-11). Shared blog assets (`/blog/` index, RSS, redirects, cross-hub checks, taxonomy rules, new-hub template) live in `oriz-guides`. The hub has no relative paths to sibling repos.
- `content/<category>/<subcategory>/<slug>.mdx`: posts. URLs stay flat inside the hub at `/blog/home/<slug>/` from the `slug` field.
- `migration.json`: every old item that belongs to this hub, with its new slug and status.
- `app/`, `components/`, `lib/`, `scripts/`: the Next.js 16 static site. `vendor/`: oriz-kit tarballs.
