import Link from 'next/link';
import { type Post, postHref } from '@/lib/posts';
import { getCategory, getSubcategory } from '@/lib/taxonomy';

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function PostCard({ post }: { readonly post: Post }) {
  const sub = getSubcategory(post.category, post.subcategory);
  const category = getCategory(post.category);
  return (
    <article className="group relative flex flex-col gap-2 rounded-lg border bg-card p-4 text-card-foreground shadow-xs transition-colors hover:border-foreground/30 motion-safe:transition-shadow motion-safe:hover:shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {post.type === 'pillar' && (
          <span className="rounded-full bg-primary px-2 py-0.5 font-medium text-primary-foreground">
            Guide
          </span>
        )}
        <span>{sub?.title ?? category?.title}</span>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
      </div>
      <h3 className="text-base font-semibold leading-snug">
        <Link
          href={postHref(post.slug)}
          className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline"
        >
          {post.title}
        </Link>
      </h3>
      <p className="line-clamp-3 text-sm text-muted-foreground">{post.description}</p>
      <p className="mt-auto text-xs text-muted-foreground">Updated {formatDate(post.updated)}</p>
    </article>
  );
}

export function PostGrid({ posts }: { readonly posts: readonly Post[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  );
}
