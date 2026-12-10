import { buildLlmsTxt } from '@chirag127/seo';
import { activeTaxonomy, getPosts, postsIn } from '@/lib/posts';
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export function GET(): Response {
  const posts = getPosts();
  const body = buildLlmsTxt({
    name: SITE_NAME,
    tagline: SITE_TAGLINE,
    siteUrl: SITE_URL,
    intro: [
      'General information for India, written and checked by a named author. Not legal, tax or financial advice.',
    ],
    sections: activeTaxonomy(posts).map((category) => ({
      heading: category.title,
      entries: postsIn(posts, category.slug).map((post) => ({
        label: post.title,
        href: `${post.slug}/`,
        summary: post.description,
      })),
    })),
  });
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
