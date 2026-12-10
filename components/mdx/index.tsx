import Link from 'next/link';
import type { AnchorHTMLAttributes, TableHTMLAttributes } from 'react';
import { Callout } from './Callout';
import { Chart } from './Chart';
import { Mermaid } from './Mermaid';
import { Term } from './Term';
import { ToolLink } from './ToolLink';

function MdxLink({ href = '', children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

function MdxTable({ children, ...props }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-left text-sm" {...props}>
        {children}
      </table>
    </div>
  );
}

export const MDX_COMPONENTS: Record<string, unknown> = {
  a: MdxLink,
  table: MdxTable,
  Callout,
  Chart,
  Mermaid,
  Term,
  ToolLink,
};
