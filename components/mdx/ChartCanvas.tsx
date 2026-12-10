'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface ChartDatum {
  readonly [key: string]: string | number;
}

export interface ChartInnerProps {
  readonly type: 'bar' | 'line';
  readonly x: string;
  readonly y: string;
  readonly unit?: string;
  readonly data: readonly ChartDatum[];
}

function formatIndian(value: number, unit?: string): string {
  const formatted = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
  if (!unit) return formatted;
  if (unit === '₹') return `₹${formatted}`;
  if (unit === '%') return `${formatted}%`;
  return `${formatted} ${unit}`;
}

function formatAxis(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 10_000_000) return `${(value / 10_000_000).toFixed(1)}Cr`;
  if (abs >= 100_000) return `${(value / 100_000).toFixed(1)}L`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(0)}k`;
  return String(value);
}

export default function ChartCanvas({ type, x, y, unit, data }: ChartInnerProps) {
  const rows = data.map((row) => ({ ...row }));
  const tooltipFormatter = (value: unknown) => {
    const num = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(num) ? formatIndian(num, unit) : String(value ?? '');
  };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {type === 'line' ? (
          <LineChart data={rows} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey={x} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
            <YAxis tickFormatter={formatAxis} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
            <Tooltip
              formatter={tooltipFormatter}
              contentStyle={{
                backgroundColor: 'var(--popover)',
                borderColor: 'var(--border)',
                color: 'var(--popover-foreground)',
                borderRadius: '0.5rem',
                fontSize: '0.8125rem',
              }}
            />
            <Line
              type="monotone"
              dataKey={y}
              stroke="var(--foreground)"
              strokeWidth={2}
              dot={{ r: 3.5, fill: 'var(--foreground)' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        ) : (
          <BarChart data={rows} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey={x} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
            <YAxis tickFormatter={formatAxis} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
            <Tooltip
              formatter={tooltipFormatter}
              contentStyle={{
                backgroundColor: 'var(--popover)',
                borderColor: 'var(--border)',
                color: 'var(--popover-foreground)',
                borderRadius: '0.5rem',
                fontSize: '0.8125rem',
              }}
            />
            <Bar dataKey={y} fill="var(--foreground)" radius={[4, 4, 0, 0]} maxBarSize={56} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
