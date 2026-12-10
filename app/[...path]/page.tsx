import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingView, listingTitle } from '@/components/blog/ListingView';
import { PostView } from '@/components/blog/PostView';
import { getPost, getPosts } from '@/lib/posts';
import { allRoutes, resolveRoute, routePath } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getCategory } from '@/lib/taxonomy';

// Static export: every path is listed below, nothing renders on demand.
export const dynamicParams = false;

interface Props {
  readonly params: Promise<{ path: string[] }>;
}

export function generateStaticParams(): { path: string[] }[] {
  return allRoutes(getPosts()).map((path) => ({ path }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const route = resolveRoute(path, getPosts());
  if (!route) return {};
  if (route.kind === 'post') {
    const post = getPost(route.slug);
    if (!post) return {};
    return pageMetadata({
      title: post.title,
      description: post.description,
      path: `${post.slug}/`,
      type: 'article',
      publishedTime: post.published,
      modifiedTime: post.updated,
      authors: [post.author],
      keywords: post.tags,
    });
  }
  const category = getCategory(route.category);
  return pageMetadata({
    title: listingTitle(
      route.kind === 'subcategory' ? route : { category: route.category, page: route.page },
    ),
    description: category?.description ?? '',
    path: routePath(path).slice(1),
    noindex: route.page > 1,
  });
}

export default async function HubPage({ params }: Props) {
  const { path } = await params;
  const route = resolveRoute(path, getPosts());
  if (!route) notFound();
  if (route.kind === 'post') {
    const post = getPost(route.slug);
    if (!post) notFound();
    return <PostView post={post} />;
  }
  if (route.kind === 'subcategory')
    return <ListingView category={route.category} sub={route.sub} page={route.page} />;
  return <ListingView category={route.category} page={route.page} />;
}
