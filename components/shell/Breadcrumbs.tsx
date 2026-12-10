'use client';

import { type Crumb, SiteBreadcrumbs } from '@chirag127/layout';
import Link from 'next/link';

/** Client wrapper so the kit breadcrumbs can use next/link (functions cannot cross the server boundary). */
export function Breadcrumbs({ items }: { readonly items: readonly Crumb[] }) {
  return <SiteBreadcrumbs items={items} linkComponent={Link} className="no-print" />;
}
