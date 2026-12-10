import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GLOSSARY, glossaryPattern } from '@/lib/glossary';
import { slugifyHeading } from '@/lib/mdx';
import {
  activeTaxonomy,
  countWords,
  loadPosts,
  pageHref,
  paginate,
  parsePost,
  pillarFor,
  relatedPosts,
  splitFrontmatter,
} from '@/lib/posts';
import { allRoutes, resolveRoute } from '@/lib/routes';
import { BASE_PATH, hubUrl, SITE_URL } from '@/lib/site';
import { getSubcategory, titleFromSlug } from '@/lib/taxonomy';

const FM = (extra = ''): string => `---
title: "A test post about rent agreements"
description: "A description that is long enough to pass the frontmatter check."
slug: test-post
hub: home
category: renting-societies
subcategory: rent-agreements
tags: [rent, tds]
type: supporting
author: Chirag Singhal
published: 2026-12-01
updated: 2026-12-02
${extra}---

First paragraph of the **post**.

## Why 11 months?

Because of the Registration Act and leases above one year.
`;

describe('frontmatter', () => {
  it('splits frontmatter and body', () => {
    const { data, body } = splitFrontmatter(FM());
    expect((data as { slug: string }).slug).toBe('test-post');
    expect(body.trim().startsWith('First paragraph')).toBe(true);
  });

  it('parses dates written as bare YAML dates', () => {
    const post = parsePost(FM(), 'renting-societies/rent-agreements/test-post.mdx');
    expect(post.published).toBe('2026-12-01');
    expect(post.summary).toBe('First paragraph of the post.');
    expect(post.sensitive).toBe(false);
  });

  it('rejects a subcategory outside its category', () => {
    const raw = FM().replace('subcategory: rent-agreements', 'subcategory: home-loans');
    expect(() => parsePost(raw, 'x.mdx')).toThrow(/not in category/);
  });

  it('rejects a folder that does not match the frontmatter', () => {
    expect(() => parsePost(FM(), 'buying-selling/home-loans/test-post.mdx')).toThrow(/folder does not match/);
  });

  it('counts prose words and skips code fences', () => {
    expect(countWords('one two\n\n```mermaid\nA --> B\n```\n\nthree')).toBe(3);
  });
});

describe('real content', () => {
  const posts = loadPosts();

  it('loads every post with valid frontmatter and unique slugs', () => {
    expect(posts.length).toBeGreaterThan(0);
    expect(new Set(posts.map((post) => post.slug)).size).toBe(posts.length);
  });

  it('gives every supporting post with a pillar in its category a pillar', () => {
    for (const post of posts.filter((entry) => entry.type === 'supporting')) {
      const hasPillar = posts.some((entry) => entry.type === 'pillar' && entry.category === post.category);
      if (hasPillar) expect(pillarFor(post, posts)?.type).toBe('pillar');
    }
  });

  it('resolves every generated route and never a reserved one', () => {
    for (const route of allRoutes(posts)) expect(resolveRoute(route, posts)).toBeDefined();
    expect(resolveRoute(['page', '2'], posts)).toBeUndefined();
    expect(resolveRoute(['no-such-post'], posts)).toBeUndefined();
  });

  it('lists only categories that have posts', () => {
    for (const category of activeTaxonomy(posts)) expect(category.count).toBeGreaterThan(0);
  });

  it('links related posts that share a category or tags', () => {
    const post = posts[0];
    if (!post) return;
    for (const other of relatedPosts(post, posts)) expect(other.slug).not.toBe(post.slug);
  });
});

describe('routing helpers', () => {
  it('paginates with page 1 at the base URL', () => {
    expect(pageHref('/land-records/', 1)).toBe('/land-records/');
    expect(pageHref('/land-records/', 3)).toBe('/land-records/page/3/');
    const slice = paginate([1, 2, 3, 4, 5], 2, 2);
    expect(slice).toEqual({ items: [3, 4], page: 2, totalPages: 3 });
  });

  it('builds canonical hub URLs', () => {
    expect(SITE_URL).toBe('https://oriz.in/blog/home/');
    expect(hubUrl('mutation-and-khata-india/')).toBe('https://oriz.in/blog/home/mutation-and-khata-india/');
  });

  it('titles slugs and keeps acronyms', () => {
    expect(titleFromSlug('rera-and-builders')).toBe('RERA and builders');
    expect(getSubcategory('land-records', 'surveys-svamitva-ulpin')?.title).toBe('Surveys SVAMITVA ULPIN');
  });
});

describe('mdx helpers', () => {
  it('slugifies headings like GitHub', () => {
    expect(slugifyHeading('Why 11 months?')).toBe('why-11-months');
    expect(slugifyHeading('Step 1: short-term or long-term?')).toBe('step-1-short-term-or-long-term');
  });

  it('matches glossary acronyms as whole words only', () => {
    const tds = GLOSSARY.find((term) => term.id === 'tds');
    if (!tds) throw new Error('missing tds');
    expect(glossaryPattern(tds).test('Deduct TDS at 1%')).toBe(true);
    expect(glossaryPattern(tds).test('TDSX code')).toBe(false);
  });
});

describe('config', () => {
  it('uses one base path in site.ts, next.config.mjs and wrangler.jsonc', () => {
    const next = readFileSync(join(process.cwd(), 'next.config.mjs'), 'utf8');
    const wrangler = readFileSync(join(process.cwd(), 'wrangler.jsonc'), 'utf8');
    expect(BASE_PATH).toBe('/blog/home');
    expect(next).toContain(`BASE_PATH = '${BASE_PATH}'`);
    expect(wrangler).toContain(`"base_path": "${BASE_PATH}"`);
    expect(wrangler).not.toMatch(/"main"\s*:/);
    expect(wrangler).not.toMatch(/"routes"\s*:/);
  });
});
