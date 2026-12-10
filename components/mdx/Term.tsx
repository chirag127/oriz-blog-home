import type { ReactNode } from 'react';
import { getTerm } from '@/lib/glossary';

export interface TermProps {
  readonly id: string;
  readonly children: ReactNode;
}

/**
 * Glossary popover rendered at build time with the native HTML Popover API (no client JS).
 * lib/mdx.ts wraps only the first use of each term in a post, so the popover id is unique per page.
 */
export function Term({ id, children }: TermProps) {
  const entry = getTerm(id);
  if (!entry) return <>{children}</>;
  const popId = `glossary-${entry.id}`;

  return (
    <span className="inline">
      <button
        type="button"
        popoverTarget={popId}
        className="cursor-help border-b border-dotted border-foreground/55 text-inherit transition-colors hover:border-foreground focus-visible:rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title={entry.definition}
      >
        {children}
      </button>
      <span
        id={popId}
        popover="auto"
        className="glossary-popover m-auto max-w-sm rounded-lg border bg-popover p-4 text-left text-sm leading-6 text-popover-foreground shadow-lg"
      >
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Glossary
        </span>
        <span className="mb-1 block font-semibold text-foreground">{entry.term}</span>
        <span className="block">{entry.definition}</span>
      </span>
    </span>
  );
}
