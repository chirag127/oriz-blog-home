// Build-time MDX compiler: extracts headings for the TOC, extracts FAQ pairs for JSON-LD,
// turns ```mermaid fences into <Mermaid /> elements and wraps the first mention of each glossary
// term in <Term /> (native HTML popover, zero runtime JS).
import type { FaqItem } from '@chirag127/seo';
import { evaluate } from '@mdx-js/mdx';
import type { TOCItemType } from 'fumadocs-core/toc';
import type { Code, Heading, Link as MdastLink, Paragraph, Root, RootContent, Text } from 'mdast';
import { toString as mdastToString } from 'mdast-util-to-string';
import type { ComponentType } from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import { visitParents } from 'unist-util-visit-parents';
import { GLOSSARY, glossaryPattern } from './glossary';

export interface TocEntry {
  readonly id: string;
  readonly title: string;
  readonly depth: number;
}

export interface CompiledPost {
  readonly Content: ComponentType<{ components?: Record<string, unknown> }>;
  readonly toc: readonly TocEntry[];
  readonly tocItems: readonly TOCItemType[];
  readonly faqs: readonly FaqItem[];
}

/** Deterministic GitHub-style heading slug, matching anchor links across rebuilds. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function makeUniqueSlugger(): (text: string) => string {
  const counts = new Map<string, number>();
  return (text: string) => {
    const base = slugifyHeading(text) || 'section';
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen}`;
  };
}

function remarkHeadingsAndFaq(toc: TocEntry[], faqs: FaqItem[]) {
  return () => (tree: Root) => {
    const slugger = makeUniqueSlugger();
    const children = tree.children;

    for (let i = 0; i < children.length; i += 1) {
      const node = children[i];
      if (node?.type !== 'heading') continue;
      const heading = node as Heading;
      const title = mdastToString(heading).trim();
      if (!title) continue;
      const id = slugger(title);
      heading.data = {
        ...heading.data,
        hProperties: {
          ...((heading.data?.hProperties as Record<string, unknown> | undefined) ?? {}),
          id,
        },
      };
      if (heading.depth >= 2 && heading.depth <= 3) {
        toc.push({ id, title, depth: heading.depth });
      }
      // Question headings (ending in "?") followed by a paragraph become FAQPage JSON-LD entries.
      if (heading.depth >= 2 && heading.depth <= 3 && title.endsWith('?')) {
        const next = children[i + 1];
        if (next && next.type === 'paragraph') {
          const answer = mdastToString(next as Paragraph)
            .replace(/\s+/g, ' ')
            .trim();
          if (answer.length >= 25) {
            faqs.push({ question: title, answer });
          }
        }
      }
    }
  };
}

function remarkMermaidBlocks() {
  return () => (tree: Root) => {
    visitParents(tree, 'code', (node: Code, ancestors) => {
      if (node.lang?.toLowerCase() !== 'mermaid') return;
      const parent = ancestors[ancestors.length - 1];
      if (!parent || !('children' in parent)) return;
      const index = (parent.children as RootContent[]).indexOf(node);
      if (index === -1) return;
      const replacement = {
        type: 'mdxJsxFlowElement',
        name: 'Mermaid',
        attributes: [{ type: 'mdxJsxAttribute', name: 'chart', value: node.value }],
        children: [],
      };
      (parent.children as unknown[])[index] = replacement;
    });
  };
}

const SKIP_ANCESTORS = new Set([
  'heading',
  'link',
  'linkReference',
  'code',
  'inlineCode',
  'mdxJsxFlowElement',
  'mdxJsxTextElement',
]);

function remarkGlossaryPopovers() {
  const entries = GLOSSARY.map((term) => ({ term, pattern: glossaryPattern(term) }));
  return () => (tree: Root) => {
    const used = new Set<string>();
    visitParents(tree, 'text', (node: Text, ancestors) => {
      if (!node.value.trim()) return;
      if (ancestors.some((ancestor) => SKIP_ANCESTORS.has(ancestor.type))) return;
      const parent = ancestors[ancestors.length - 1];
      if (!parent || !('children' in parent)) return;

      let fragments: unknown[] = [node];
      let changed = false;

      for (const { term, pattern } of entries) {
        if (used.has(term.id)) continue;
        const nextFragments: unknown[] = [];
        for (const fragment of fragments) {
          if (used.has(term.id) || (fragment as { type?: string }).type !== 'text') {
            nextFragments.push(fragment);
            continue;
          }
          const value = (fragment as Text).value;
          const match = pattern.exec(value);
          if (!match || match.index === undefined) {
            nextFragments.push(fragment);
            continue;
          }
          used.add(term.id);
          changed = true;
          const before = value.slice(0, match.index);
          const matched = match[0];
          const after = value.slice(match.index + matched.length);
          if (before) nextFragments.push({ type: 'text', value: before });
          nextFragments.push({
            type: 'mdxJsxTextElement',
            name: 'Term',
            attributes: [{ type: 'mdxJsxAttribute', name: 'id', value: term.id }],
            children: [{ type: 'text', value: matched }],
          });
          if (after) nextFragments.push({ type: 'text', value: after });
        }
        fragments = nextFragments;
      }

      if (!changed) return;
      const list = parent.children as unknown[];
      const index = list.indexOf(node);
      if (index === -1) return;
      list.splice(index, 1, ...fragments);
    });
  };
}

/**
 * Posts in this hub live at /blog/home/<slug>/. A `/blog/<slug>/` link to a post in this hub becomes
 * `/<slug>/` (next/link adds the base path). Any other root-relative link points at another oriz.in
 * Worker, so it becomes an absolute https://oriz.in URL and never gets the /blog/home prefix.
 */
function remarkLocalHubLinks(hubSlugs: ReadonlySet<string>) {
  return () => (tree: Root) => {
    visitParents(tree, 'link', (node: MdastLink) => {
      if (!node.url.startsWith('/') || node.url.startsWith('//')) return;
      const match = /^\/blog\/([a-z0-9-]+)\/?(#.*)?$/i.exec(node.url);
      const slug = match?.[1];
      if (slug && hubSlugs.has(slug)) {
        node.url = `/${slug}/${match?.[2] ?? ''}`;
        return;
      }
      node.url = `https://oriz.in${node.url}`;
    });
  };
}

export async function compileMdx(body: string, hubSlugs: ReadonlySet<string>): Promise<CompiledPost> {
  const toc: TocEntry[] = [];
  const faqs: FaqItem[] = [];
  const mod = await evaluate(body, {
    ...jsxRuntime,
    remarkPlugins: [
      remarkGfm,
      remarkMermaidBlocks(),
      remarkLocalHubLinks(hubSlugs),
      remarkHeadingsAndFaq(toc, faqs),
      remarkGlossaryPopovers(),
    ],
  });

  const tocItems: TOCItemType[] = toc.map((entry) => ({
    title: entry.title,
    url: `#${entry.id}`,
    depth: entry.depth,
  }));

  return {
    Content: mod.default as ComponentType<{ components?: Record<string, unknown> }>,
    toc,
    tocItems,
    faqs,
  };
}
