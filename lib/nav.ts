// Builds the left-sidebar navigation (categories and subcategories) and footer columns for @chirag127/layout.
// Runs on the server in components/shell/SiteShell.tsx so post bodies never ship to the browser.
import type { FooterColumn, NavGroup, SiteNav } from '@chirag127/layout';
import { activeTaxonomy, categoryHref, type Post, subcategoryHref } from './posts';
import { HUB_NAME, ORIGIN, REPO_URL } from './site';
import { CATEGORIES } from './taxonomy';

export function buildSidebarNav(posts: readonly Post[]): SiteNav {
  const active = activeTaxonomy(posts);
  const activeBySlug = new Map(active.map((cat) => [cat.slug, cat]));

  const groups: NavGroup[] = CATEGORIES.filter((cat) => activeBySlug.has(cat.slug)).map((cat, index) => {
    const counts = activeBySlug.get(cat.slug);
    const items = (counts?.subcategories ?? []).map((sub) => ({
      title: sub.title,
      href: subcategoryHref(cat.slug, sub.slug),
      badge: sub.count,
    }));
    return {
      title: cat.title,
      defaultOpen: index < 2,
      items,
      hub: {
        title: `All ${cat.title.toLowerCase()}`,
        href: categoryHref(cat.slug),
        badge: counts?.count,
      },
    };
  });

  return {
    label: `${HUB_NAME} topics`,
    items: [{ title: 'All posts', href: '/' }],
    groups,
    bottomItems: [
      { title: 'All blog hubs', href: `${ORIGIN}/blog/` },
      { title: 'Tools on oriz.in', href: `${ORIGIN}/tools/` },
    ],
  };
}

export function buildFooterColumns(posts: readonly Post[]): readonly FooterColumn[] {
  const topCategories = activeTaxonomy(posts)
    .slice(0, 5)
    .map((cat) => ({ title: cat.title, href: categoryHref(cat.slug) }));

  return [
    {
      title: 'Topics',
      items: [{ title: 'Hub home', href: '/' }, ...topCategories],
    },
    {
      title: 'Oriz',
      items: [
        { title: 'oriz.in home', href: `${ORIGIN}/` },
        { title: 'All blog hubs', href: `${ORIGIN}/blog/` },
        { title: 'Free tools', href: `${ORIGIN}/tools/` },
        { title: 'AI and account settings', href: `${ORIGIN}/settings/` },
      ],
    },
    {
      title: 'About',
      items: [
        { title: 'Privacy policy', href: `${ORIGIN}/legal/privacy/` },
        { title: 'Help', href: `${ORIGIN}/help/` },
        { title: 'Source code (MIT)', href: REPO_URL },
      ],
    },
  ];
}
