'use client';

import {
  SiteShell as KitShell,
  type PagefindModule,
  type SiteFooterProps,
  type SiteNav,
} from '@chirag127/layout';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { BASE_PATH } from '@/lib/site';

interface DocsShellProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly brandName: string;
  readonly brandIcon: ReactNode;
  readonly children: ReactNode;
}

let pagefind: Promise<PagefindModule> | undefined;

/** Loads the Pagefind bundle under the hub base path, so result URLs include /blog/home/. */
function loadPagefind(): Promise<PagefindModule> {
  pagefind ??= (async () => {
    const url = `${BASE_PATH}/pagefind/pagefind.js`;
    const mod = (await import(/* webpackIgnore: true */ url)) as PagefindModule & {
      options?: (opts: { baseUrl: string }) => Promise<void>;
    };
    await mod.options?.({ baseUrl: `${BASE_PATH}/` });
    await mod.init?.();
    return mod;
  })();
  return pagefind;
}

/** Client wrapper around the oriz-kit shell: reads the current path and passes next/link. */
export function DocsShell({ nav, footer, brandName, brandIcon, children }: DocsShellProps) {
  const pathname = usePathname() ?? '/';
  return (
    <div className="oriz-shell">
      <KitShell
        brand={{ name: brandName, href: '/', icon: brandIcon }}
        nav={nav}
        currentPath={pathname}
        linkComponent={Link}
        footer={footer}
        search={{
          loadPagefind,
          label: 'Search this hub...',
          placeholder: 'Search home, land and planet posts',
        }}
        contentWidth="full"
        mainClassName="block"
      >
        {children}
      </KitShell>
    </div>
  );
}
