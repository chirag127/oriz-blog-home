// Loads every post in content/ at build time, validates the frontmatter contract (okf/decisions.md)
// and answers the listing, related-post and pillar questions the pages need. Runs only in Node.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import * as v from 'valibot';
import { parse as parseYaml } from 'yaml';
import { CATEGORIES, CATEGORY_SLUGS, getSubcategory } from './taxonomy';

export const CONTENT_DIR = join(process.cwd(), 'content');
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Path segments that pages, Pagefind or Next.js already use at the top of the hub. */
export const RESERVED_SLUGS: readonly string[] = [
  'page',
  'pagefind',
  '_next',
  'sitemap.xml',
  'llms.txt',
  '404',
];

const DateField = v.pipe(
  v.union([v.string(), v.date()]),
  v.transform((input) => (typeof input === 'string' ? input : input.toISOString().slice(0, 10))),
  v.regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
);

const FrontmatterSchema = v.object({
  title: v.pipe(v.string(), v.minLength(10)),
  description: v.pipe(v.string(), v.minLength(30)),
  slug: v.pipe(v.string(), v.regex(SLUG, 'Lower-case words joined by hyphens')),
  hub: v.literal('home'),
  category: v.picklist(CATEGORY_SLUGS as [string, ...string[]]),
  subcategory: v.pipe(v.string(), v.regex(SLUG)),
  tags: v.optional(v.array(v.string()), []),
  type: v.picklist(['pillar', 'supporting']),
  tldr: v.optional(v.string()),
  author: v.pipe(v.string(), v.minLength(2)),
  published: DateField,
  updated: DateField,
  lastChecked: v.optional(DateField),
  ymyl: v.optional(v.boolean(), false),
  sensitive: v.optional(v.boolean(), false),
  sources: v.optional(v.array(v.pipe(v.string(), v.url())), []),
  draft: v.optional(v.boolean(), false),
});

export type Frontmatter = v.InferOutput<typeof FrontmatterSchema>;

export interface Post extends Frontmatter {
  /** MDX body without the frontmatter block. */
  readonly body: string;
  /** Path relative to content/, with forward slashes. */
  readonly file: string;
  readonly words: number;
  readonly readingMinutes: number;
  /** TL;DR from the frontmatter, or the first paragraph when the field is missing. */
  readonly summary: string;
}

export function splitFrontmatter(raw: string): { data: unknown; body: string } {
  const text = raw.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  if (!text.startsWith('---\n')) throw new Error('missing frontmatter block');
  const end = text.indexOf('\n---', 4);
  if (end === -1) throw new Error('frontmatter block is not closed');
  const yaml = text.slice(4, end);
  const afterFence = text.indexOf('\n', end + 4);
  const body = afterFence === -1 ? '' : text.slice(afterFence + 1);
  return { data: parseYaml(yaml), body };
}

/** Rough prose word count: code, JSX tags, expressions and Markdown syntax are left out. */
export function countWords(body: string): number {
  const prose = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[A-Z][\s\S]*?\/>/g, ' ')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/[#*_`>|[\]()-]/g, ' ');
  return prose.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

function firstParagraph(body: string): string {
  for (const block of body.split(/\n{2,}/)) {
    const line = block.trim();
    if (!line || /^[#<|`>-]/.test(line) || line.startsWith('*(')) continue;
    return line.replace(/\*\*|__|\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ');
  }
  return '';
}

function walk(dir: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return name.endsWith('.mdx') ? [full] : [];
  });
}

export function parsePost(raw: string, file: string): Post {
  const { data, body } = splitFrontmatter(raw);
  const result = v.safeParse(FrontmatterSchema, data);
  if (!result.success) {
    const issues = result.issues.map((issue) => `${v.getDotPath(issue) ?? '(root)'}: ${issue.message}`);
    throw new Error(`${file}: invalid frontmatter\n  ${issues.join('\n  ')}`);
  }
  const fm = result.output;
  if (!getSubcategory(fm.category, fm.subcategory)) {
    throw new Error(
      `${file}: subcategory "${fm.subcategory}" is not in category "${fm.category}" (lib/taxonomy.ts)`,
    );
  }
  const parts = file.split('/');
  if (parts.length === 3 && (parts[0] !== fm.category || parts[1] !== fm.subcategory)) {
    throw new Error(`${file}: folder does not match category/subcategory ${fm.category}/${fm.subcategory}`);
  }
  const words = countWords(body);
  return {
    ...fm,
    body,
    file,
    words,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    summary: fm.tldr?.trim() || firstParagraph(body),
  };
}

export function sortPosts(posts: readonly Post[]): Post[] {
  return [...posts].sort(
    (a, b) =>
      b.updated.localeCompare(a.updated) ||
      b.published.localeCompare(a.published) ||
      a.title.localeCompare(b.title),
  );
}

export function loadPosts(dir: string = CONTENT_DIR): Post[] {
  const posts = walk(dir).map((full) => {
    const file = relative(dir, full).split(sep).join('/');
    return parsePost(readFileSync(full, 'utf8'), file);
  });
  const seen = new Map<string, string>();
  for (const post of posts) {
    const other = seen.get(post.slug);
    if (other) throw new Error(`Duplicate slug "${post.slug}" in ${other} and ${post.file}`);
    if (CATEGORY_SLUGS.includes(post.slug) || RESERVED_SLUGS.includes(post.slug)) {
      throw new Error(`${post.file}: slug "${post.slug}" clashes with a category or reserved path`);
    }
    seen.set(post.slug, post.file);
  }
  return sortPosts(posts.filter((post) => !post.draft));
}

let cache: Post[] | undefined;

/** All published posts, newest first. Cached for the build. */
export function getPosts(): Post[] {
  cache ??= loadPosts();
  return cache;
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((post) => post.slug === slug);
}

// Hrefs below have no base path: next/link adds /blog/home itself.
export const postHref = (slug: string): string => `/${slug}/`;
export const categoryHref = (category: string): string => `/${category}/`;
export const subcategoryHref = (category: string, sub: string): string => `/${category}/${sub}/`;
export const pageHref = (base: string, page: number): string => (page <= 1 ? base : `${base}page/${page}/`);

export function postsIn(posts: readonly Post[], category: string, sub?: string): Post[] {
  return posts.filter(
    (post) => post.category === category && (sub === undefined || post.subcategory === sub),
  );
}

export interface PageSlice<T> {
  readonly items: T[];
  readonly page: number;
  readonly totalPages: number;
}

export function paginate<T>(items: readonly T[], page: number, perPage: number): PageSlice<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  return { items: items.slice((current - 1) * perPage, current * perPage), page: current, totalPages };
}

/** Build-time related posts: same subcategory, then same category, then shared tags. */
export function relatedPosts(post: Post, posts: readonly Post[], limit = 4): Post[] {
  const tags = new Set(post.tags);
  return posts
    .filter((other) => other.slug !== post.slug)
    .map((other) => {
      let score = other.tags.filter((tag) => tags.has(tag)).length;
      if (other.category === post.category) score += 2;
      if (other.subcategory === post.subcategory && other.category === post.category) score += 3;
      return { other, score };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.other.updated.localeCompare(a.other.updated) ||
        a.other.title.localeCompare(b.other.title),
    )
    .slice(0, limit)
    .map(({ other }) => other);
}

/** The pillar guide a supporting post links back to: same subcategory first, then same category. */
export function pillarFor(post: Post, posts: readonly Post[]): Post | undefined {
  if (post.type === 'pillar') return undefined;
  const pillars = posts.filter((other) => other.type === 'pillar' && other.category === post.category);
  return pillars.find((pillar) => pillar.subcategory === post.subcategory) ?? pillars[0];
}

/** Supporting posts a pillar links to: every supporting post in its category. */
export function supportingFor(post: Post, posts: readonly Post[]): Post[] {
  if (post.type !== 'pillar') return [];
  return posts.filter((other) => other.type === 'supporting' && other.category === post.category);
}

export interface CategoryWithPosts {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly count: number;
  readonly subcategories: readonly { slug: string; title: string; count: number }[];
}

/** Categories and subcategories that have at least one post, in taxonomy order. */
export function activeTaxonomy(posts: readonly Post[]): CategoryWithPosts[] {
  return CATEGORIES.map((category) => ({
    slug: category.slug,
    title: category.title,
    description: category.description,
    count: postsIn(posts, category.slug).length,
    subcategories: category.subcategories
      .map((sub) => ({ ...sub, count: postsIn(posts, category.slug, sub.slug).length }))
      .filter((sub) => sub.count > 0),
  })).filter((category) => category.count > 0);
}
