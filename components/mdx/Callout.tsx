import { AlertTriangle, Info, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';

export type CalloutType = 'note' | 'info' | 'tip' | 'warning' | 'danger';

export interface CalloutProps {
  readonly type?: CalloutType;
  readonly title?: string;
  readonly children?: ReactNode;
}

const STYLES: Record<CalloutType, { box: string; icon: typeof Info; label: string }> = {
  note: {
    box: 'border-border bg-muted/50 text-foreground',
    icon: Info,
    label: 'Note',
  },
  info: {
    box: 'border-border bg-muted/50 text-foreground',
    icon: Info,
    label: 'Info',
  },
  tip: {
    box: 'border-emerald-600/35 bg-emerald-500/8 text-foreground dark:border-emerald-400/35 dark:bg-emerald-400/10',
    icon: Lightbulb,
    label: 'Tip',
  },
  warning: {
    box: 'border-amber-600/40 bg-amber-500/10 text-foreground dark:border-amber-400/40 dark:bg-amber-400/10',
    icon: AlertTriangle,
    label: 'Warning',
  },
  danger: {
    box: 'border-destructive/50 bg-destructive/10 text-foreground',
    icon: AlertTriangle,
    label: 'Caution',
  },
};

export function Callout({ type = 'note', title, children }: CalloutProps) {
  const style = STYLES[type] ?? STYLES.note;
  const Icon = style.icon;

  return (
    <aside
      role="note"
      data-callout={type}
      className={`not-prose my-6 rounded-lg border-l-4 border px-4 py-3.5 text-sm leading-6 ${style.box}`}
    >
      <div className="mb-1.5 flex items-center gap-2 font-semibold">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span>{title || style.label}</span>
      </div>
      <div className="space-y-2 text-foreground/90 [&_a]:underline [&_a]:underline-offset-4 [&_p]:m-0">
        {children}
      </div>
    </aside>
  );
}
