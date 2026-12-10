// Every URL below the hub home comes from one catch-all route (app/[...path]/page.tsx).
// Static export needs a non-empty, exact list of params, which allRoutes() builds.
import { activeTaxonomy, type Post, paginate, postsIn } from './posts';
import { POSTS_PER_PAGE } from './site';
import { getCategory, getSubcategory } from './taxonomy';

export type HubRoute =
  | { readonly kind: 'post'; readonly slug: string }
  | { readonly kind: 'category'; readonly category: string; readonly page: number }
  | { readonly kind: 'subcategory'; readonly category: string; readonly sub: string; readonly page: number };

function pageNumber(raw: string | undefined): number | undefined {
  if (!raw || !/^[1-9]\d*$/.test(raw)) return undefined;
  return Number(raw);
}

function pageCount(count: number): number {
  return paginate(new Array(count).fill(0), 1, POSTS_PER_PAGE).totalPages;
}

/** Maps URL segments to a page, or undefined for a 404. Page 1 never has a /page/1/ URL. */
export function resolveRoute(segments: readonly string[], posts: readonly Post[]): HubRoute | undefined {
  const [first, second, third, fourth, ...rest] = segments;
  if (!first || rest.length > 0) return undefined;

  if (segments.length === 1) {
    if (posts.some((post) => post.slug === first)) return { kind: 'post', slug: first };
    if (getCategory(first) && postsIn(posts, first).length > 0)
      return { kind: 'category', category: first, page: 1 };
    return undefined;
  }

  if (!getCategory(first)) return undefined;
  const inCategory = postsIn(posts, first);

  if (second === 'page' && segments.length === 3) {
    const page = pageNumber(third);
    if (page && page >= 2 && page <= pageCount(inCategory.length))
      return { kind: 'category', category: first, page };
    return undefined;
  }

  if (!second || !getSubcategory(first, second)) return undefined;
  const inSub = postsIn(posts, first, second);
  if (inSub.length === 0) return undefined;
  if (segments.length === 2) return { kind: 'subcategory', category: first, sub: second, page: 1 };
  if (third === 'page' && segments.length === 4) {
    const page = pageNumber(fourth);
    if (page && page >= 2 && page <= pageCount(inSub.length)) {
      return { kind: 'subcategory', category: first, sub: second, page };
    }
  }
  return undefined;
}

/** Every catch-all path to prerender: posts, categories, subcategories and their extra pages. */
export function allRoutes(posts: readonly Post[]): string[][] {
  const routes: string[][] = posts.map((post) => [post.slug]);
  for (const category of activeTaxonomy(posts)) {
    routes.push([category.slug]);
    for (let page = 2; page <= pageCount(category.count); page += 1)
      routes.push([category.slug, 'page', String(page)]);
    for (const sub of category.subcategories) {
      routes.push([category.slug, sub.slug]);
      for (let page = 2; page <= pageCount(sub.count); page += 1) {
        routes.push([category.slug, sub.slug, 'page', String(page)]);
      }
    }
  }
  return routes;
}

/** Path inside the hub for a route, with a trailing slash and no base path. */
export function routePath(segments: readonly string[]): string {
  return `/${segments.join('/')}/`;
}
