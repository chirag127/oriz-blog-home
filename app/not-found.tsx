import type { Metadata } from 'next';
import Link from 'next/link';
import { activeTaxonomy, categoryHref, getPosts } from '@/lib/posts';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This page does not exist. Pick a topic from the Home, land and planet hub instead.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  const taxonomy = activeTaxonomy(getPosts());
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">
        This page does not exist. Try a topic instead, or press Ctrl K to search.
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        <li>
          <Link className="font-medium hover:underline" href="/">
            Hub home
          </Link>
        </li>
        {taxonomy.map((category) => (
          <li key={category.slug}>
            <Link className="font-medium hover:underline" href={categoryHref(category.slug)}>
              {category.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
