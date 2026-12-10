'use client';

import { AnchorProvider, TOCItem, type TOCItemType } from 'fumadocs-core/toc';

/** Right-sidebar table of contents. fumadocs-core marks the heading in view as active. */
export function RightToc({ items }: { readonly items: readonly TOCItemType[] }) {
  if (items.length === 0) return null;
  return (
    <AnchorProvider toc={[...items]} single>
      <nav aria-label="On this page" className="text-sm">
        <p className="mb-2 font-semibold text-foreground">On this page</p>
        <ul className="space-y-1 border-l">
          {items.map((item) => (
            <li key={item.url}>
              <TOCItem
                href={item.url}
                className={`-ml-px block border-l border-transparent py-1 pr-2 text-muted-foreground transition-colors hover:text-foreground data-[active=true]:border-foreground data-[active=true]:font-medium data-[active=true]:text-foreground ${
                  item.depth >= 3 ? 'pl-6' : 'pl-3'
                }`}
              >
                {item.title}
              </TOCItem>
            </li>
          ))}
        </ul>
      </nav>
    </AnchorProvider>
  );
}
