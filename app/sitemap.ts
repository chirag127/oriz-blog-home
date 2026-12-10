import { buildSitemap } from '@chirag127/seo';
import type { MetadataRoute } from 'next';
import { activeTaxonomy, categoryHref, getPosts, subcategoryHref } from '@/lib/posts';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

// Paths are relative to SITE_URL (https://oriz.in/blog/home/). Extra listing pages are noindex, so left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const pages = [
    { path: '', lastModified: posts[0]?.updated },
    ...activeTaxonomy(posts).flatMap((category) => [
      { path: categoryHref(category.slug).slice(1) },
      ...category.subcategories.map((sub) => ({ path: subcategoryHref(category.slug, sub.slug).slice(1) })),
    ]),
    ...posts.map((post) => ({ path: `${post.slug}/`, lastModified: post.updated })),
  ];
  return buildSitemap(pages, { baseUrl: SITE_URL });
}
