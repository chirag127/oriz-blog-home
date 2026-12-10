import { JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { PostGrid } from '@/components/blog/PostCard';
import { PageAds } from '@/components/shell/PageAds';
import { activeTaxonomy, categoryHref, getPosts, postHref } from '@/lib/posts';
import { hubJsonLd, pageMetadata } from '@/lib/seo';
import { HUB_NAME, SITE_TAGLINE } from '@/lib/site';

export const metadata = pageMetadata({
  title: `${HUB_NAME}: property, land, home, farming and environment guides`,
  description: SITE_TAGLINE,
  path: '',
});

export default function HubHome() {
  const posts = getPosts();
  const taxonomy = activeTaxonomy(posts);
  const pillars = posts.filter((post) => post.type === 'pillar');
  const latest = posts.filter((post) => post.type !== 'pillar').slice(0, 9);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">Oriz blog</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{HUB_NAME}</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">{SITE_TAGLINE}</p>
        <p className="text-sm text-muted-foreground">
          {posts.length} posts in {taxonomy.length} topics. Each money, tax and law post shows its sources and
          the date its facts were last checked.
        </p>
      </header>

      {pillars.length > 0 && (
        <section aria-labelledby="guides" className="space-y-4">
          <h2 id="guides" className="text-xl font-semibold">
            Complete guides
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {pillars.map((post) => (
              <li key={post.slug}>
                <Link
                  href={postHref(post.slug)}
                  className="block h-full rounded-lg border bg-card p-4 shadow-xs transition-colors hover:border-foreground/30"
                >
                  <span className="block font-semibold leading-snug">{post.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {post.readingMinutes} min read
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="topics" className="space-y-4">
        <h2 id="topics" className="text-xl font-semibold">
          Topics
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {taxonomy.map((category) => (
            <li key={category.slug}>
              <Link
                href={categoryHref(category.slug)}
                className="block h-full rounded-lg border p-4 transition-colors hover:bg-accent"
              >
                <span className="block font-semibold">{category.title}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{category.description}</span>
                <span className="mt-2 block text-xs text-muted-foreground">
                  {category.count} {category.count === 1 ? 'post' : 'posts'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="latest" className="space-y-4">
        <h2 id="latest" className="text-xl font-semibold">
          Latest posts
        </h2>
        <PostGrid posts={latest} />
      </section>

      <PageAds />
      <JsonLd data={[...hubJsonLd()]} />
    </div>
  );
}
