import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Lightbulb,
  ScrollText,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { PerformanceChart } from '../../components/dashboard/PerformanceChart';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeading } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { PageLoading } from '../../components/ui/States';
import { useAuth } from '../../hooks/useAuth';
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading';
import { useToast } from '../../hooks/useToast';
import {
  getActivities,
  getBusinessProfile,
  getProductCount,
  getReportNarrative,
} from '../../services/reportHelpers';
import type { PeriodKey } from '../../utils/analytics';
import { getActivityStats, getPerformanceSummary } from '../../utils/analytics';
import { formatLongToday, formatNumber, formatPercent } from '../../utils/format';

export function ReportsPage() {
  const loading = useSimulatedLoading();
  const { pushToast } = useToast();
  const { user } = useAuth();
  const [period, setPeriod] = useState<PeriodKey>('bulanan');
  const [exporting, setExporting] = useState(false);
  const [exportedAt, setExportedAt] = useState('');

  const data = useMemo(() => {
    const activities = getActivities();
    return {
      profile: getBusinessProfile(),
      narrative: getReportNarrative(),
      stats: getActivityStats(activities),
      products: getProductCount(),
    };
  }, []);

  if (loading) return <PageLoading />;

  const summary = getPerformanceSummary(period);

  const handleExport = () => {
    setExporting(true);
    window.setTimeout(() => {
      setExporting(false);
      setExportedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
      pushToast('Simulasi export PDF selesai. Laporan siap ditinjau.', 'success');
    }, 900);
  };

  return (
    <div className="animate-fade-up space-y-5">
      <PageHeader
        eyebrow="Dokumentasi"
        title="Laporan"
        description="Ringkasan performa, aktivitas, hasil analisis, dan rekomendasi usaha dalam satu tampilan laporan."
        actions={
          <Button icon={<Download size={15} />} loading={exporting} onClick={handleExport}>
            {exporting ? 'Menyiapkan laporan...' : 'Export PDF (Simulasi)'}
          </Button>
        }
      />

      {exportedAt && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-800">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          <span>
            Simulasi export PDF berhasil pada pukul <strong>{exportedAt} WIB</strong>. Pada tahap frontend ini berkas
            PDF belum dibuat sungguhan; tombol ini mensimulasikan alur unduh laporan.
          </span>
        </div>
      )}

      <Card padding="lg" className="relative overflow-hidden">
        <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-navy/[0.04] blur-2xl" />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="navy">Laporan Periodik</Badge>
              <Badge tone="neutral">{data.profile.type}</Badge>
            </div>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight text-ink">Laporan Performa {data.profile.name}</h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted">
              Disusun untuk {user?.name ?? data.profile.owner.name} · Periode data {formatLongToday()} · Skala usaha{' '}
              {data.profile.scale === 'kecil' ? 'kecil' : 'besar'}
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-5 rounded-xl border border-line bg-canvas/50 px-5 py-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Penjualan</p>
              <p className="mt-1 text-lg font-extrabold text-ink">{formatNumber(summary.totalPenjualan, 'unit')}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Aktivitas</p>
              <p className="mt-1 text-lg font-extrabold text-ink">{data.stats.total}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Katalog</p>
              <p className="mt-1 text-lg font-extrabold text-ink">{data.products}</p>
            </div>
          </div>
        </div>
      </Card>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card padding="lg">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
              <TrendingUp size={17} />
            </span>
            <CardHeading title="Ringkasan Performa Bisnis" description="Gambaran umum pencapaian usaha pada periode berjalan." />
          </div>
          <p className="text-[13px] leading-relaxed text-ink">{data.narrative.performance}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line bg-canvas/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Pencapaian target</p>
              <p className="mt-1 text-lg font-extrabold text-ink">{summary.achievement.toFixed(1)}%</p>
              <p className="mt-0.5 text-[11px] text-muted">Target {formatNumber(summary.totalTarget, 'unit')}</p>
            </div>
            <div className="rounded-xl border border-line bg-canvas/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Pertumbuhan</p>
              <p className="mt-1 text-lg font-extrabold text-emerald-600">{formatPercent(summary.growth)}</p>
              <p className="mt-0.5 text-[11px] text-muted">Awal ke akhir periode</p>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
              <ScrollText size={17} />
            </span>
            <CardHeading title="Ringkasan Aktivitas" description="Catatan aktivitas usaha dan tingkat penyelesaiannya." />
          </div>
          <p className="text-[13px] leading-relaxed text-ink">{data.narrative.activities}</p>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Selesai</p>
              <p className="mt-1 text-lg font-extrabold text-ink">{data.stats.counts.selesai}</p>
            </div>
            <div className="rounded-xl border border-sky-200/70 bg-sky-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">Berjalan</p>
              <p className="mt-1 text-lg font-extrabold text-ink">{data.stats.counts.berjalan}</p>
            </div>
            <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Tertunda</p>
              <p className="mt-1 text-lg font-extrabold text-ink">{data.stats.counts.tertunda}</p>
            </div>
          </div>
        </Card>
      </section>

      <section id="report-chart">
        <PerformanceChart period={period} onPeriodChange={setPeriod} />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card padding="lg">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
              <FileText size={17} />
            </span>
            <CardHeading title="Hasil Analisis" description="Temuan utama dari data usaha yang tercatat." />
          </div>
          <ol className="space-y-3">
            {data.narrative.analysis.map((item, index) => (
              <li key={index} className="flex items-start gap-3 rounded-xl border border-line bg-canvas/40 p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-navy text-[10px] font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-[13px] leading-relaxed text-ink">{item}</p>
              </li>
            ))}
          </ol>
        </Card>

        <Card padding="lg">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
              <Lightbulb size={17} />
            </span>
            <CardHeading
              title="Rekomendasi"
              description="Saran tindakan yang dapat ditindaklanjuti."
              action={
                <Link to="/recommendations" className="inline-flex items-center gap-1 text-[11px] font-bold text-navy hover:underline">
                  Semua <ArrowRight size={12} />
                </Link>
              }
            />
          </div>
          <ul className="space-y-3">
            {data.narrative.recommendations.map((item, index) => (
              <li key={index} className="flex items-start gap-3 rounded-xl border border-navy/10 bg-navy/[0.03] p-3.5">
                <Sparkles size={15} className="mt-0.5 shrink-0 text-navy" />
                <p className="text-[13px] leading-relaxed text-ink">{item}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            Rekomendasi bersifat simulasi analisis data lokal dan bukan hasil model AI sungguhan.
          </p>
        </Card>
      </section>
    </div>
  );
}
