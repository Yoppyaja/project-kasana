import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardHeading } from '../ui/Card';
import type { PeriodKey } from '../../utils/analytics';
import { getPerformanceSummary, getSeries } from '../../utils/analytics';
import { formatNumber } from '../../utils/format';

interface PerformanceChartProps {
  period: PeriodKey;
  onPeriodChange: (period: PeriodKey) => void;
  unitLabel?: string;
  totalLabel?: string;
}

const periodLabels: { key: PeriodKey; label: string }[] = [
  { key: 'mingguan', label: 'Mingguan' },
  { key: 'bulanan', label: 'Bulanan' },
  { key: 'tahunan', label: 'Tahunan' },
];

export function PerformanceChart({
  period,
  onPeriodChange,
  unitLabel = 'unit',
  totalLabel = 'Total penjualan',
}: PerformanceChartProps) {
  const series = getSeries(period);
  const summary = getPerformanceSummary(period);

  return (
    <Card padding="lg">
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <CardHeading
          title="Performa Bisnis"
          description="Perbandingan capaian aktual terhadap target pada periode terpilih."
        />
        <div className="flex shrink-0 rounded-xl border border-line bg-canvas p-1">
          {periodLabels.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onPeriodChange(item.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                period === item.key
                  ? 'bg-surface text-navy shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-medium text-muted">{totalLabel}</p>
          <p className="mt-0.5 text-lg font-bold text-ink">{formatNumber(summary.totalPenjualan, unitLabel)}</p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-muted">Pencapaian target</p>
          <p className="mt-0.5 text-lg font-bold text-ink">{summary.achievement.toFixed(1)}%</p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="text-[11px] font-medium text-muted">Aktivitas terkait</p>
          <p className="mt-0.5 text-lg font-bold text-ink">{formatNumber(summary.totalAktivitas)}</p>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="kasanaPerformanceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#142D50" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#142D50" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#64748B' }}
              tickLine={false}
              axisLine={false}
              dy={8}
            />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} axisLine={false} width={44} />
            <Tooltip
              cursor={{ stroke: '#CBD5E1', strokeWidth: 1 }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #E2E8F0',
                boxShadow: '0 8px 24px rgba(20,45,80,0.10)',
                fontSize: 12,
              }}
              formatter={(value: number, name: string) => [
                formatNumber(value, unitLabel),
                name === 'penjualan' ? 'Aktual' : name === 'target' ? 'Target' : 'Aktivitas',
              ]}
            />
            <Area
              type="monotone"
              dataKey="penjualan"
              stroke="#142D50"
              strokeWidth={2.5}
              fill="url(#kasanaPerformanceFill)"
              activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: '#142D50' }}
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke="#94A3B8"
              strokeWidth={1.8}
              strokeDasharray="5 5"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-[11px] font-medium text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-navy" /> Aktual
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full bg-slate-400" /> Target
        </span>
        <span className="ml-auto">
          Puncak: <strong className="text-ink">{summary.best.label}</strong> ({formatNumber(summary.best.penjualan, unitLabel)})
        </span>
      </div>
    </Card>
  );
}
