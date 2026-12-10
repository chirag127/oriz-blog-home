// Server component: builds the sidebar (this hub's categories and subcategories) from content/ at build
// time, so post bodies never ship to the browser. Header, drawer and footer come from @chirag127/layout.
import { ConsentSettingsButton } from '@chirag127/consent';
import { House } from 'lucide-react';
import type { ReactNode } from 'react';
import { buildFooterColumns, buildSidebarNav } from '@/lib/nav';
import { getPosts } from '@/lib/posts';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';
import { DocsShell } from './DocsShell';

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"
    aria-hidden="true"
  >
    <House className="size-4" />
  </span>
);

export function SiteShell({ children }: { readonly children: ReactNode }) {
  const posts = getPosts();
  const year = new Date().getFullYear();
  return (
    <DocsShell
      nav={buildSidebarNav(posts)}
      brandName={SITE_NAME}
      brandIcon={BRAND_ICON}
      footer={{
        brandName: SITE_NAME,
        tagline: SITE_TAGLINE,
        columns: buildFooterColumns(posts),
        bottom: (
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              © {year} Oriz by Chirag Singhal. General information, not legal, tax or financial advice.
            </span>
            <ConsentSettingsButton />
          </span>
        ),
      }}
    >
      {children}
    </DocsShell>
  );
}
