import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CheckCircle2, Gauge, SlidersHorizontal, Target, TrendingUp } from 'lucide-react';
import { BusinessInsightsPanel } from '../../components/dashboard/BusinessInsights';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { PerformanceChart } from '../../components/dashboard/PerformanceChart';
import { Button } from '../../components/ui/Button';
import { Card, CardHeading } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { PageLoading } from '../../components/ui/States';
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading';
import { getActivities } from '../../services/storage';
import type { PeriodKey } from '../../utils/analytics';
import {
  getActivityStats,
  getComparison,
  getPerformanceSummary,
  getTrend,
} from '../../utils/analytics';
import { getBusinessDisplayContext } from '../../utils/businessContext';
import { formatNumber, formatPercent } from '../../utils/format';

const statusMeta = [
  { key: 'selesai' as const, label: 'Selesai', color: '#10B981' },
  { key: 'berjalan' as const, label: 'Berjalan', color: '#38BDF8' },
  { key: 'tertunda' as const, label: 'Tertunda', color: '#F59E0B' },
];

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #E2E8F0',
  boxShadow: '0 8px 24px rgba(20,45,80,0.10)',
  fontSize: 12,
};

function formatMetric(value: number, unit: string) {
  if (unit === '%') return `${value}%`;
  if (unit === 'poin') return `${value} poin`;
  return formatNumber(value, unit);
}

export function AnalyticsPage() {
  const loading = useSimulatedLoading();
  const [period, setPeriod] = useState<PeriodKey>('bulanan');
  const context = useMemo(() => getBusinessDisplayContext(), []);

  const data = useMemo(() => {
    const activities = getActivities();
    const stats = getActivityStats(activities);
    return {
      summary: getPerformanceSummary('bulanan'),
      comparison: getComparison(),
      trend: getTrend(),
      stats,
      insights: context.insights,
      pie: statusMeta.map((meta) => ({
        name: meta.label,
        value: stats.counts[meta.key],
        color: meta.color,
      })),
    };
  }, [context]);

  if (loading) return <PageLoading />;

  const summary = getPerformanceSummary(period);
  const template = context.template;
  const features = context.configuration.enabledFeatures;
  const totalLabel =
    template.categoryId === 'lainnya'
      ? 'Total capaian'
      : template.salesGrowthLabel.replace(/^Pertumbuhan\s+/, 'Total ');

  return (
    <div className="animate-fade-up space-y-5">
      <PageHeader
        eyebrow="Business Intelligence"
        title="Analisis Bisnis"
        description={`Pantau performa ${template.productPluralLabel}, bandingkan periode, dan pahami tren aktivitas ${context.specialization}.`}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={template.salesGrowthLabel}
          value={formatPercent(summary.growth)}
          hint={`Dari awal ke akhir periode ${period}`}
          icon={<TrendingUp size={18} />}
          trend={{ value: summary.growth >= 0 ? 'Tren naik' : 'Tren turun', positive: summary.growth >= 0 }}
        />
        <KpiCard
          label="Pencapaian Target"
          value={`${summary.achievement.toFixed(1)}%`}
          hint={`Total ${formatNumber(summary.totalPenjualan, template.unitLabel)}`}
          icon={<Target size={18} />}
          trend={{
            value: summary.achievement >= 100 ? 'Mencapai target' : 'Di bawah target',
            positive: summary.achievement >= 100,
          }}
        />
        <KpiCard
          label="Aktivitas Selesai"
          value={`${data.stats.completionRate.toFixed(0)}%`}
          hint={`${data.stats.counts.selesai} dari ${data.stats.total} aktivitas`}
          icon={<CheckCircle2 size={18} />}
          trend={{
            value: `${data.stats.counts.tertunda} tertunda`,
            positive: data.stats.counts.tertunda === 0,
          }}
        />
        <KpiCard
          label="Rata-rata per Periode"
          value={formatNumber(Math.round(summary.averagePerPoint), template.unitLabel)}
          hint={`Puncak pada ${summary.best.label}`}
          icon={<Gauge size={18} />}
        />
      </section>

      <PerformanceChart
        period={period}
        onPeriodChange={setPeriod}
        unitLabel={template.unitLabel}
        totalLabel={totalLabel}
      />

      <section className="grid gap-5 xl:grid-cols-3">
        <Card padding="lg" className="xl:col-span-2">
          <CardHeading
            title="Tren Aktivitas Usaha"
            description="Jumlah aktivitas yang tercatat dan diselesaikan pada delapan periode terakhir."
            action={
              <span className="hidden items-center gap-4 text-[11px] font-medium text-muted sm:flex">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-navy" /> Tercatat
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" /> Selesai
                </span>
              </span>
            }
          />
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#142D50" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#142D50" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} axisLine={false} dy={8} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} axisLine={false} width={40} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="aktivitas"
                  name="Tercatat"
                  stroke="#142D50"
                  strokeWidth={2.4}
                  fill="url(#analyticsTrendFill)"
                />
                <Line
                  type="monotone"
                  dataKey="selesai"
                  name="Selesai"
                  stroke="#38BDF8"
                  strokeWidth={2.2}
                  dot={{ r: 2.5, fill: '#38BDF8', strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeading title="Distribusi Status" description="Komposisi status seluruh aktivitas yang tercatat." />
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.pie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.pie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-2.5">
            {data.pie.map((item) => (
              <li key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-muted">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
                  {item.name}
                </span>
                <span className="font-bold text-ink">
                  {item.value} <span className="font-medium text-muted">aktivitas</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl bg-canvas/60 px-3.5 py-3 text-[11px] leading-relaxed text-muted">
            <BarChart3 size={13} className="mr-1.5 inline text-navy" />
            Tingkat penyelesaian aktivitas saat ini <strong className="text-ink">{data.stats.completionRate.toFixed(0)}%</strong>.
          </div>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        {features.advancedAnalysis ? (
          <Card padding="lg">
            <CardHeading
              title="Perbandingan Periode"
              description="Perbandingan indikator utama periode berjalan terhadap periode sebelumnya."
            />
            <ul className="divide-y divide-line">
              {data.comparison.map((metric) => {
                const delta = metric.previous ? ((metric.current - metric.previous) / metric.previous) * 100 : 0;
                const positive = delta >= 0;
                return (
                  <li key={metric.label} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-ink">{metric.label}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          positive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {formatPercent(delta)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-slate-300"
                            style={{ width: `${Math.min(100, (metric.previous / Math.max(metric.current, metric.previous, 1)) * 100)}%` }}
                          />
                        </div>
                        <span className="w-16 text-right text-[10px] font-medium text-muted">
                          {formatMetric(metric.previous, metric.unit)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy/[0.08]">
                          <div
                            className="h-full rounded-full bg-navy"
                            style={{ width: `${Math.min(100, (metric.current / Math.max(metric.current, metric.previous, 1)) * 100)}%` }}
                          />
                        </div>
                        <span className="w-16 text-right text-[10px] font-bold text-ink">
                          {formatMetric(metric.current, metric.unit)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex items-center gap-4 border-t border-line pt-3.5 text-[10px] font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-4 rounded-full bg-slate-300" /> Periode sebelumnya
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-4 rounded-full bg-navy" /> Periode berjalan
              </span>
            </div>
          </Card>
        ) : (
          <FeatureDisabledCard
            title="Perbandingan periode dinonaktifkan"
            description="Fitur analisis lanjutan sedang dimatikan pada Konfigurasi Usaha. Aktifkan kembali kapan saja untuk melihat perbandingan indikator antar periode."
          />
        )}

        {features.businessInsights ? (
          <BusinessInsightsPanel insights={data.insights} />
        ) : (
          <FeatureDisabledCard
            title="Business insights dinonaktifkan"
            description="Panel ringkasan kondisi, perhatian, dan peluang sedang dimatikan pada Konfigurasi Usaha. Aktifkan kembali kapan saja melalui Pengaturan."
          />
        )}
      </section>
    </div>
  );
}

function FeatureDisabledCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <Card padding="lg" className="flex flex-col items-start justify-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
        <SlidersHorizontal size={18} />
      </span>
      <h3 className="mt-4 text-sm font-bold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted">{description}</p>
      {children}
      <Link to="/settings" className="mt-4">
        <Button variant="outline" size="sm">
          Buka Pengaturan
        </Button>
      </Link>
    </Card>
  );
}
