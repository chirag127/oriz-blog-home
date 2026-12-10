'use client';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ChartDatum } from './ChartCanvas';

// Recharts stays out of the first-load JS bundle and loads only when a chart scrolls near the viewport.
const LazyChartCanvas = lazy(() => import('./ChartCanvas'));

export interface ChartProps {
  readonly type?: 'bar' | 'line';
  readonly title: string;
  readonly x: string;
  readonly y: string;
  readonly unit?: string;
  readonly data: readonly ChartDatum[];
}

function formatCell(value: string | number | undefined, unit?: string): string {
  if (value === undefined) return '';
  if (typeof value !== 'number') return value;
  const formatted = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
  if (!unit) return formatted;
  if (unit === '₹') return `₹${formatted}`;
  if (unit === '%') return `${formatted}%`;
  return `${formatted} ${unit}`;
}

export function Chart({ type = 'bar', title, x, y, unit, data }: ChartProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <figure ref={ref} className="not-prose my-6 rounded-lg border bg-card p-4 text-card-foreground shadow-xs">
      <figcaption className="mb-3 text-sm font-semibold text-foreground">{title}</figcaption>
      {visible ? (
        <Suspense
          fallback={
            <div className="grid h-64 place-items-center rounded-md bg-muted/50 text-sm text-muted-foreground">
              Loading chart...
            </div>
          }
        >
          <LazyChartCanvas type={type} x={x} y={y} unit={unit} data={data} />
        </Suspense>
      ) : (
        <div className="grid h-64 place-items-center rounded-md bg-muted/40 text-sm text-muted-foreground">
          Chart loads as you scroll.
        </div>
      )}
      <details className="mt-3 border-t pt-2 text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none font-medium text-foreground/80 hover:text-foreground">
          View chart data table ({data.length} rows)
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b">
                <th className="py-1.5 pr-4 font-semibold capitalize text-foreground">{x}</th>
                <th className="py-1.5 font-semibold capitalize text-foreground">{y}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static build-time chart rows
                <tr key={index} className="border-b last:border-b-0">
                  <td className="py-1.5 pr-4 text-foreground/90">{String(row[x] ?? '')}</td>
                  <td className="py-1.5 font-mono text-foreground">{formatCell(row[y], unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
