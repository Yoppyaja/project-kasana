import type { ReactNode } from 'react';
import { Card } from '../ui/Card';

interface KpiCardProps {
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
  trend?: { value: string; positive: boolean };
  sparkline?: number[];
}

function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const width = 84;
  const height = 30;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * (width - 4) + 2;
    const y = height - 3 - ((value - min) / span) * (height - 8);
    return `${x},${y}`;
  });
  const line = points.join(' ');
  const area = `2,${height - 2} ${line} ${width - 2},${height - 2}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="shrink-0">
      <polygon points={area} fill="rgba(20,45,80,0.07)" />
      <polyline
        points={line}
        fill="none"
        stroke="#1F426B"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KpiCard({ label, value, hint, icon, trend, sparkline }: KpiCardProps) {
  return (
    <Card className="card-hover group relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-semibold tracking-[-0.01em] text-muted">{label}</p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/[0.06] text-navy ring-1 ring-inset ring-navy/10 transition-colors group-hover:bg-navy group-hover:text-white">
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ink">{value}</p>
        {sparkline && <Sparkline data={sparkline} />}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
              trend.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {trend.value}
          </span>
        )}
        <span className="text-[11px] leading-snug text-muted">{hint}</span>
      </div>
    </Card>
  );
}
