import { ArrowUpRight, Wrench } from 'lucide-react';
import { resolveToolLink } from '@/lib/tools';

export interface ToolLinkProps {
  readonly app: string;
  readonly tool: string;
}

export function ToolLink({ app, tool }: ToolLinkProps) {
  const info = resolveToolLink(app, tool);
  return (
    <aside className="not-prose my-6 rounded-lg border bg-card p-4 text-card-foreground shadow-xs transition-colors hover:border-foreground/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-md bg-muted text-foreground"
            aria-hidden="true"
          >
            <Wrench className="size-4" />
          </span>
          <div className="space-y-0.5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Free tool on oriz.in/{info.app}
            </p>
            <p className="font-semibold leading-snug text-foreground">{info.title}</p>
            <p className="text-sm text-muted-foreground">{info.description}</p>
          </div>
        </div>
        <a
          href={info.href}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Open tool
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
