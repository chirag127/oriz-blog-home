// Thin wrapper around @chirag127/seo so every page shares one site config and canonical URL rule.
import {
  articleJsonLd,
  type BreadcrumbItem,
  breadcrumbListJsonLd,
  buildMetadata,
  type FaqItem,
  faqPageJsonLd,
  type JsonLdObject,
  type PageInput,
  type SiteConfig,
  webSiteJsonLd,
} from '@chirag127/seo';
import type { Metadata } from 'next';
import type { Post } from './posts';
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  BASE_PATH,
  HUB_NAME,
  hubUrl,
  ORIGIN,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from './site';
import { getCategory, getSubcategory } from './taxonomy';

export const SEO_SITE: SiteConfig = {
  name: SITE_NAME,
  url: SITE_URL,
  tagline: SITE_TAGLINE,
  description: SITE_TAGLINE,
  locale: 'en_IN',
  defaultOgImage: 'og-default.svg',
  logoPath: 'favicon.svg',
  icons: {
    icon: [{ url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' }],
  },
  manifest: false,
};

export function rootMetadata(): Metadata {
  return buildMetadata({ site: SEO_SITE });
}

export function pageMetadata(page: PageInput): Metadata {
  return buildMetadata({ site: SEO_SITE, page });
}

export function hubJsonLd(): readonly JsonLdObject[] {
  return [
    webSiteJsonLd({
      name: `${SITE_NAME} (${HUB_NAME})`,
      url: SITE_URL,
      description: SITE_TAGLINE,
      inLanguage: 'en-IN',
    }),
    breadcrumbListJsonLd([
      { name: 'Oriz', url: `${ORIGIN}/` },
      { name: 'Blog', url: `${ORIGIN}/blog/` },
      { name: HUB_NAME, url: SITE_URL },
    ]),
  ];
}

export function listingJsonLd(crumbs: readonly BreadcrumbItem[]): readonly JsonLdObject[] {
  return [breadcrumbListJsonLd(crumbs)];
}

export function postJsonLd(post: Post, faqs: readonly FaqItem[]): readonly JsonLdObject[] {
  const url = hubUrl(`${post.slug}/`);
  const category = getCategory(post.category);
  const sub = getSubcategory(post.category, post.subcategory);
  const crumbs: BreadcrumbItem[] = [
    { name: 'Oriz', url: `${ORIGIN}/` },
    { name: 'Blog', url: `${ORIGIN}/blog/` },
    { name: HUB_NAME, url: SITE_URL },
    ...(category ? [{ name: category.title, url: hubUrl(`${category.slug}/`) }] : []),
    ...(category && sub ? [{ name: sub.title, url: hubUrl(`${category.slug}/${sub.slug}/`) }] : []),
    { name: post.title, url },
  ];

  const nodes: JsonLdObject[] = [
    articleJsonLd({
      headline: post.title,
      description: post.description,
      url,
      datePublished: post.published,
      dateModified: post.updated,
      authorName: post.author || AUTHOR_NAME,
      authorUrl: AUTHOR_URL,
      publisherName: 'Oriz',
      image: hubUrl('og-default.svg'),
    }),
    breadcrumbListJsonLd(crumbs),
  ];

  if (faqs.length > 0) {
    nodes.push(faqPageJsonLd(faqs));
  }

  return nodes;
}
