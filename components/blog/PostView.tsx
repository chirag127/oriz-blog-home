import { JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { MDX_COMPONENTS } from '@/components/mdx';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { PageAds } from '@/components/shell/PageAds';
import { compileMdx } from '@/lib/mdx';
import {
  categoryHref,
  getPosts,
  type Post,
  pillarFor,
  postHref,
  relatedPosts,
  subcategoryHref,
  supportingFor,
} from '@/lib/posts';
import { postJsonLd } from '@/lib/seo';
import { HUB_NAME, ORIGIN } from '@/lib/site';
import { getCategory, getSubcategory } from '@/lib/taxonomy';
import { formatDate, PostGrid } from './PostCard';
import { RightToc } from './Toc';

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export async function PostView({ post }: { readonly post: Post }) {
  const posts = getPosts();
  const compiled = await compileMdx(post.body, new Set(posts.map((entry) => entry.slug)));
  const { Content } = compiled;
  const category = getCategory(post.category);
  const sub = getSubcategory(post.category, post.subcategory);
  const pillar = pillarFor(post, posts);
  const supporting = supportingFor(post, posts);
  const related = relatedPosts(post, posts, 3);

  const crumbs = [
    { title: 'Blog', href: `${ORIGIN}/blog/` },
    { title: HUB_NAME, href: '/' },
    ...(category ? [{ title: category.title, href: categoryHref(category.slug) }] : []),
    ...(category && sub ? [{ title: sub.title, href: subcategoryHref(category.slug, sub.slug) }] : []),
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-10">
      <div className="min-w-0 max-w-3xl flex-1 space-y-6">
        <Breadcrumbs items={crumbs} />

        <article data-pagefind-body className="space-y-6">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {post.type === 'pillar' && (
                <span className="rounded-full bg-primary px-2.5 py-0.5 font-medium text-primary-foreground">
                  Complete guide
                </span>
              )}
              {sub && (
                <Link
                  href={subcategoryHref(post.category, post.subcategory)}
                  className="rounded-full border px-2.5 py-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {sub.title}
                </Link>
              )}
            </div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{post.title}</h1>
            <p className="text-lg text-muted-foreground">{post.description}</p>
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground" data-pagefind-ignore>
              <span>
                By <span className="font-medium text-foreground">{post.author}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Updated {formatDate(post.updated)}</span>
              {post.lastChecked && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Facts last checked {formatDate(post.lastChecked)}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{post.readingMinutes} min read</span>
            </p>
          </header>

          {post.summary && (
            <section aria-labelledby="tldr" className="rounded-lg border bg-muted/40 p-4">
              <h2
                id="tldr"
                className="mb-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
              >
                TL;DR
              </h2>
              <p className="leading-7">{post.summary}</p>
            </section>
          )}

          {compiled.toc.length > 0 && (
            <details className="rounded-lg border p-4" data-pagefind-ignore>
              <summary className="cursor-pointer font-semibold">
                Contents ({compiled.toc.length} sections)
              </summary>
              <ol className="mt-3 space-y-1.5 text-sm">
                {compiled.toc.map((entry) => (
                  <li key={entry.id} className={entry.depth >= 3 ? 'pl-4' : ''}>
                    <a
                      href={`#${entry.id}`}
                      className="text-muted-foreground hover:text-foreground hover:underline"
                    >
                      {entry.title}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <div className="post-prose prose prose-neutral max-w-none dark:prose-invert prose-headings:tracking-tight prose-a:underline-offset-4">
            <Content components={MDX_COMPONENTS} />
          </div>
        </article>

        {post.sources.length > 0 && (
          <section aria-labelledby="sources" className="space-y-2 border-t pt-6" data-pagefind-ignore>
            <h2 id="sources" className="text-lg font-semibold">
              Sources
            </h2>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              {post.sources.map((source) => (
                <li key={source} className="break-words">
                  <a
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground hover:underline"
                  >
                    {hostOf(source)}
                  </a>
                  <span className="sr-only"> ({source})</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {pillar && (
          <aside className="rounded-lg border p-4" data-pagefind-ignore>
            <p className="text-sm text-muted-foreground">Part of the complete guide</p>
            <Link href={postHref(pillar.slug)} className="font-semibold hover:underline">
              {pillar.title}
            </Link>
          </aside>
        )}

        {supporting.length > 0 && (
          <section aria-labelledby="in-this-guide" className="space-y-3" data-pagefind-ignore>
            <h2 id="in-this-guide" className="text-lg font-semibold">
              Detailed posts in this topic
            </h2>
            <PostGrid posts={supporting} />
          </section>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related" className="space-y-3" data-pagefind-ignore>
            <h2 id="related" className="text-lg font-semibold">
              Related posts
            </h2>
            <PostGrid posts={related} />
          </section>
        )}

        <PageAds off={post.sensitive} />
        <JsonLd data={[...postJsonLd(post, compiled.faqs)]} />
      </div>

      {compiled.tocItems.length > 0 && (
        <aside className="hidden w-60 shrink-0 xl:block" data-pagefind-ignore>
          <div className="pt-12">
            <RightToc items={compiled.tocItems} />
          </div>
        </aside>
      )}
    </div>
  );
}
