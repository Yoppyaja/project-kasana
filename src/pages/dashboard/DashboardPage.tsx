import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ClipboardList,
  Gauge,
  Package,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { BusinessInsightsPanel } from '../../components/dashboard/BusinessInsights';
import { BusinessTypeAnalysis } from '../../components/dashboard/BusinessTypeAnalysis';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { PerformanceChart } from '../../components/dashboard/PerformanceChart';
import { RecentActivities } from '../../components/dashboard/RecentActivities';
import { Button } from '../../components/ui/Button';
import { PageLoading } from '../../components/ui/States';
import { useAuth } from '../../hooks/useAuth';
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading';
import {
  getActivities,
  getCategories,
  getProducts,
  getSettings,
} from '../../services/storage';
import type { PeriodKey } from '../../utils/analytics';
import {
  getActivityStats,
  getKpiSnapshot,
  getSeries,
} from '../../utils/analytics';
import { getBusinessDisplayContext } from '../../utils/businessContext';
import { formatLongToday, formatNumber, formatPercent, greeting } from '../../utils/format';

const miniBars = [34, 46, 40, 58, 52, 70, 84];

export function DashboardPage() {
  const loading = useSimulatedLoading();
  const { user } = useAuth();
  const settings = useMemo(() => getSettings(), []);
  const [period, setPeriod] = useState<PeriodKey>(() => settings.business.defaultPeriod);

  const context = useMemo(() => getBusinessDisplayContext(), []);

  const data = useMemo(() => {
    const activities = getActivities();
    const monthly = getSeries('bulanan');
    return {
      profile: context.profile,
      activities,
      categories: getCategories(),
      products: getProducts(),
      insights: context.insights,
      stats: getActivityStats(activities),
      kpi: getKpiSnapshot(activities),
      salesSpark: monthly.slice(-6).map((p) => p.penjualan),
    };
  }, [context]);

  if (loading) return <PageLoading />;

  const activeProducts = data.products.filter((p) => p.status === 'aktif').length;
  const template = context.template;
  const totalLabel =
    template.categoryId === 'lainnya'
      ? 'Total capaian'
      : template.salesGrowthLabel.replace(/^Pertumbuhan\s+/, 'Total ');

  return (
    <div className="animate-fade-up space-y-5">
      <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-navy via-navy to-navy-light p-6 text-white shadow-xl shadow-navy/15 lg:p-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(circle at 88% -10%, rgba(125,211,252,0.24), transparent 38%), radial-gradient(circle at 68% 120%, rgba(14,33,60,0.9), transparent 55%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/70">
              <CalendarDays size={12} className="text-sky-200" />
              {formatLongToday()}
            </p>
            <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-[-0.03em] lg:text-[32px]">
              {greeting()}, {user?.name?.split(' ')[0] ?? 'Pengguna'}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/60">
              <span className="font-semibold text-white">{data.profile.name || 'Usaha Anda'}</span> ·{' '}
              {context.categoryLabel} · {context.specialization}. {data.insights.summary}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link to="/activities">
                <Button icon={<Plus size={15} />} className="!bg-white !text-navy !shadow-lg !shadow-black/20 hover:!bg-white/90">
                  Catat Aktivitas
                </Button>
              </Link>
              <Link to="/analytics">
                <Button
                  variant="ghost"
                  iconRight={<ArrowRight size={15} />}
                  className="border border-white/15 text-white hover:bg-white/10 hover:text-white"
                >
                  Lihat Analisis
                </Button>
              </Link>
            </div>
          </div>

          <div className="hidden w-[290px] shrink-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm xl:block">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Ringkasan Cepat</p>
                <p className="mt-1 text-sm font-bold text-white">Kesehatan performa</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                <ArrowUpRight size={12} /> Tumbuh
              </span>
            </div>
            <div className="mt-4 flex items-end gap-1.5">
              {miniBars.map((value, index) => (
                <div
                  key={index}
                  className={`flex-1 rounded-md ${index === miniBars.length - 1 ? 'bg-sky-300' : 'bg-white/20'}`}
                  style={{ height: `${value}px` }}
                />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <p className="text-[10px] font-medium text-white/45">Skor operasional</p>
                <p className="mt-0.5 text-lg font-extrabold tracking-tight">
                  {data.kpi.completionRate.toFixed(0)}%
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium text-white/45">Capaian target</p>
                <p className="mt-0.5 text-lg font-extrabold tracking-tight">
                  {data.kpi.achievement.toFixed(0)}%
                </p>
              </div>
            </div>
            <p className="mt-3 border-t border-white/10 pt-3 text-[10px] font-medium text-white/40">
              Skala {context.scaleLabel} · Konfigurasi {context.template.productLabel.toLowerCase()}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={`Total ${template.productLabel}`}
          value={formatNumber(data.products.length)}
          hint={`${activeProducts} aktif · ${data.products.length - activeProducts} nonaktif`}
          icon={<Package size={18} />}
          sparkline={[5, 6, 6, 7, 7, 8, data.products.length]}
        />
        <KpiCard
          label="Aktivitas Usaha"
          value={formatNumber(data.stats.total)}
          hint={`${data.stats.counts.selesai} selesai · ${data.stats.counts.berjalan} berjalan`}
          icon={<ClipboardList size={18} />}
          trend={{ value: `${data.stats.counts.tertunda} tertunda`, positive: data.stats.counts.tertunda === 0 }}
          sparkline={data.salesSpark.map((v) => v / 4)}
        />
        <KpiCard
          label={template.salesMetricLabel}
          value={formatNumber(data.kpi.currentPenjualan, template.unitLabel)}
          hint="Periode berjalan · Desember"
          icon={<TrendingUp size={18} />}
          trend={{ value: formatPercent(data.kpi.salesGrowth), positive: data.kpi.salesGrowth >= 0 }}
          sparkline={data.salesSpark}
        />
        <KpiCard
          label="Performa Operasional"
          value={`${data.kpi.completionRate.toFixed(0)}%`}
          hint="Aktivitas selesai dari total catatan"
          icon={<Gauge size={18} />}
          trend={{ value: `${data.kpi.achievement.toFixed(0)}% target`, positive: data.kpi.achievement >= 100 }}
          sparkline={[62, 68, 72, 74, 80, 82, data.kpi.completionRate]}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <PerformanceChart
          period={period}
          onPeriodChange={setPeriod}
          unitLabel={template.unitLabel}
          totalLabel={totalLabel}
        />
        <RecentActivities activities={data.activities} categories={data.categories} />
      </section>

      <section>
        <BusinessTypeAnalysis
          template={template}
          products={data.products}
          categories={data.categories}
          activities={data.activities}
          specialization={context.specialization}
        />
      </section>

      {context.configuration.enabledFeatures.businessInsights ? (
        <section>
          <BusinessInsightsPanel insights={data.insights} />
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-surface/70 px-5 py-4 text-xs text-muted">
          Business insights sedang dinonaktifkan. Aktifkan kembali melalui Pengaturan → Konfigurasi Usaha jika
          diperlukan.
        </div>
      )}

      {settings.display.showHints && context.configuration.enabledFeatures.advancedAnalysis && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-surface/70 px-5 py-4 text-xs text-muted">
          <span className="inline-flex items-center gap-2">
            <BarChart3 size={15} className="text-navy" />
            Ingin melihat perbandingan periode dan tren aktivitas lebih lengkap?
          </span>
          <Link to="/analytics" className="inline-flex items-center gap-1 font-bold text-navy hover:underline">
            Buka Analisis Bisnis <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );
}
