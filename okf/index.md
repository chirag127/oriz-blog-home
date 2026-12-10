---
okf_version: "0.3"
title: Oriz blog home hub knowledge
description: Content layout, frontmatter contract, migration record and decisions for the Home, land and planet blog hub at oriz.in/blog/home/.
license: "MIT"
---

# Oriz blog home hub knowledge

- [Decisions](decisions.md): taxonomy, URL rules, frontmatter fields, migration scope, YMYL handling and hub boundaries.

## Layout

- `content/<category>/<subcategory>/<slug>.mdx`: posts. URLs stay flat at `/blog/<slug>/` from the `slug` field.
- `migration.json`: every old item that belongs to this hub, with its new slug and status.
- The site shell (Next.js static export, layout kit, Worker config) is added by a later stage.
