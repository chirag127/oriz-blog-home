import Link from 'next/link';
import { pageHref } from '@/lib/posts';

export function Pagination({ base, page, totalPages }: { base: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const cls =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm transition-colors hover:bg-accent';
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-2">
      {page > 1 && (
        <Link className={cls} href={pageHref(base, page - 1)} rel="prev">
          Previous
        </Link>
      )}
      {pages.map((n) =>
        n === page ? (
          <span
            key={n}
            aria-current="page"
            className={`${cls} bg-primary text-primary-foreground hover:bg-primary`}
          >
            {n}
          </span>
        ) : (
          <Link key={n} className={cls} href={pageHref(base, n)}>
            {n}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link className={cls} href={pageHref(base, page + 1)} rel="next">
          Next
        </Link>
      )}
    </nav>
  );
}
