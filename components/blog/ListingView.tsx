import { JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { PageAds } from '@/components/shell/PageAds';
import { activeTaxonomy, categoryHref, getPosts, paginate, postsIn, subcategoryHref } from '@/lib/posts';
import { listingJsonLd } from '@/lib/seo';
import { HUB_NAME, hubUrl, ORIGIN, POSTS_PER_PAGE, SITE_URL } from '@/lib/site';
import { getCategory, getSubcategory } from '@/lib/taxonomy';
import { Pagination } from './Pagination';
import { PostGrid } from './PostCard';

export interface ListingViewProps {
  readonly category: string;
  readonly sub?: string;
  readonly page: number;
}

export function listingTitle({ category, sub, page }: ListingViewProps): string {
  const cat = getCategory(category);
  const subcat = sub ? getSubcategory(category, sub) : undefined;
  const base = subcat ? `${subcat.title}: ${cat?.title ?? ''}` : (cat?.title ?? category);
  return page > 1 ? `${base} (page ${page})` : base;
}

export function ListingView({ category, sub, page }: ListingViewProps) {
  const posts = getPosts();
  const cat = getCategory(category);
  const subcat = sub ? getSubcategory(category, sub) : undefined;
  if (!cat) return null;

  const items = postsIn(posts, category, sub);
  const slice = paginate(items, page, POSTS_PER_PAGE);
  const base = sub ? subcategoryHref(category, sub) : categoryHref(category);
  const activeCat = activeTaxonomy(posts).find((entry) => entry.slug === category);

  const crumbs = [
    { title: 'Blog', href: `${ORIGIN}/blog/` },
    { title: HUB_NAME, href: '/' },
    ...(subcat
      ? [{ title: cat.title, href: categoryHref(category) }, { title: subcat.title }]
      : [{ title: cat.title }]),
  ];
  const jsonCrumbs = [
    { name: 'Blog', url: `${ORIGIN}/blog/` },
    { name: HUB_NAME, url: SITE_URL },
    { name: cat.title, url: hubUrl(categoryHref(category)) },
    ...(subcat ? [{ name: subcat.title, url: hubUrl(subcategoryHref(category, subcat.slug)) }] : []),
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <Breadcrumbs items={crumbs} />
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">{subcat ? cat.title : HUB_NAME}</p>
        <h1 className="text-3xl font-bold tracking-tight">{subcat ? subcat.title : cat.title}</h1>
        {!subcat && <p className="max-w-3xl text-muted-foreground">{cat.description}</p>}
        <p className="text-sm text-muted-foreground">
          {items.length} {items.length === 1 ? 'post' : 'posts'}
          {slice.totalPages > 1 ? `, page ${slice.page} of ${slice.totalPages}` : ''}
        </p>
      </header>

      {activeCat && activeCat.subcategories.length > 0 && (
        <nav aria-label="Subcategories" className="flex flex-wrap gap-2">
          <Link
            href={categoryHref(category)}
            aria-current={!sub ? 'page' : undefined}
            className={`rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent ${!sub ? 'bg-primary text-primary-foreground hover:bg-primary' : ''}`}
          >
            All
          </Link>
          {activeCat.subcategories.map((entry) => (
            <Link
              key={entry.slug}
              href={subcategoryHref(category, entry.slug)}
              aria-current={entry.slug === sub ? 'page' : undefined}
              className={`rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent ${entry.slug === sub ? 'bg-primary text-primary-foreground hover:bg-primary' : ''}`}
            >
              {entry.title} <span className="opacity-70">({entry.count})</span>
            </Link>
          ))}
        </nav>
      )}

      <PostGrid posts={slice.items} />
      <Pagination base={base} page={slice.page} totalPages={slice.totalPages} />
      <PageAds />
      <JsonLd data={[...listingJsonLd(jsonCrumbs)]} />
    </div>
  );
}
