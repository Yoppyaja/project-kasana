import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Database,
  Lightbulb,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';
import { PriorityBadge, RecommendationStatusBadge } from '../../components/shared/StatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState, InlineBanner, PageLoading } from '../../components/ui/States';
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading';
import { useToast } from '../../hooks/useToast';
import { getRecommendations, setRecommendationStatus } from '../../services/storage';
import { getDashboardInsights } from '../../utils/analytics';
import type { Recommendation, RecommendationStatus } from '../../types';
import { formatShortDate } from '../../utils/format';

type StatusFilter = 'semua' | RecommendationStatus;

const statusFilters: { key: StatusFilter; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'baru', label: 'Baru' },
  { key: 'diterapkan', label: 'Diterapkan' },
  { key: 'ditunda', label: 'Ditunda' },
];

export function RecommendationsPage() {
  const loading = useSimulatedLoading();
  const { pushToast } = useToast();
  const [recommendations, setRecommendations] = useState<Recommendation[]>(() => getRecommendations());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua');
  const [priorityFilter, setPriorityFilter] = useState('');
  const insights = useMemo(() => getDashboardInsights(), []);

  const counts = useMemo(
    () => ({
      semua: recommendations.length,
      baru: recommendations.filter((r) => r.status === 'baru').length,
      diterapkan: recommendations.filter((r) => r.status === 'diterapkan').length,
      ditunda: recommendations.filter((r) => r.status === 'ditunda').length,
    }),
    [recommendations],
  );

  const highPriority = recommendations.filter((r) => r.priority === 'tinggi').length;

  const filtered = useMemo(
    () =>
      recommendations.filter((r) => {
        const matchStatus = statusFilter === 'semua' || r.status === statusFilter;
        const matchPriority = !priorityFilter || r.priority === priorityFilter;
        return matchStatus && matchPriority;
      }),
    [recommendations, statusFilter, priorityFilter],
  );

  if (loading) return <PageLoading />;

  const changeStatus = (recommendation: Recommendation, status: RecommendationStatus) => {
    setRecommendationStatus(recommendation.id, status);
    setRecommendations(getRecommendations());
    const label = status === 'diterapkan' ? 'diterapkan' : status === 'ditunda' ? 'ditunda' : 'dikembalikan ke status baru';
    pushToast(`Rekomendasi "${recommendation.title}" ${label}.`, status === 'ditunda' ? 'info' : 'success');
  };

  return (
    <div className="animate-fade-up space-y-5">
      <PageHeader
        eyebrow="Business Advisor"
        title="Rekomendasi AI"
        description="Tinjau permasalahan yang terdeteksi dari data usaha Anda beserta rekomendasi tindakan, alasan, dan potensi dampaknya."
      />

      <InlineBanner tone="info">
        <span className="flex items-start gap-2">
          <Sparkles size={14} className="mt-0.5 shrink-0" />
          <span>
            Mode simulasi: rekomendasi dihasilkan dari pola data lokal (aktivitas, performa, dan katalog) dan belum
            terhubung ke model AI sungguhan.
          </span>
        </span>
      </InlineBanner>

      <section className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy via-navy to-navy-light p-6 text-white shadow-xl shadow-navy/15 lg:p-7">
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                'radial-gradient(circle at 90% 0%, rgba(125,211,252,0.22), transparent 40%), radial-gradient(circle at 70% 120%, rgba(14,33,60,0.9), transparent 55%)',
            }}
          />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-sky-200">
              <Sparkles size={12} /> Ringkasan kondisi usaha
            </span>
            <h2 className="mt-3 text-lg font-bold leading-snug lg:text-xl">{insights.summary}</h2>
            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Masalah terdeteksi</p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight">{recommendations.length}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Prioritas tinggi</p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight text-amber-200">{highPriority}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Diterapkan</p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-300">{counts.diterapkan}</p>
              </div>
            </div>
          </div>
        </div>

        <Card padding="lg">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
              <ListChecks size={17} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-ink">Dasar analisis</h3>
              <p className="text-[11px] text-muted">Bagaimana rekomendasi disusun.</p>
            </div>
          </div>
          <ol className="mt-4 space-y-3">
            {[
              { icon: Database, title: 'Data usaha terkumpul', detail: 'Aktivitas, kategori, produk, dan performa periode berjalan.' },
              { icon: TriangleAlert, title: 'Deteksi pola masalah', detail: 'Membandingkan tren terhadap target dan kapasitas operasional.' },
              { icon: Lightbulb, title: 'Susun tindakan', detail: 'Prioritas, alasan, dan potensi dampak dari setiap rekomendasi.' },
              { icon: ShieldCheck, title: 'Keputusan tetap di Anda', detail: 'Terapkan atau tunda sesuai kondisi nyata usaha.' },
            ].map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-[10px] font-bold text-navy">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <Icon size={13} className="text-muted" /> {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{step.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      </section>

      <Card padding="md" className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-canvas p-1">
          {statusFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setStatusFilter(filter.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                statusFilter === filter.key ? 'bg-surface text-navy shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {filter.label}
              <span className="ml-1.5 rounded-full bg-navy/[0.06] px-1.5 py-0.5 text-[10px] font-bold">
                {counts[filter.key]}
              </span>
            </button>
          ))}
        </div>
        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
          aria-label="Filter prioritas rekomendasi"
          className="h-10 rounded-xl border border-line bg-canvas/40 px-3 text-xs font-medium text-ink focus-ring"
        >
          <option value="">Semua prioritas</option>
          <option value="tinggi">Prioritas tinggi</option>
          <option value="sedang">Prioritas sedang</option>
          <option value="rendah">Prioritas rendah</option>
        </select>
      </Card>

      {filtered.length === 0 ? (
        <Card padding="lg">
          <EmptyState
            icon={<Sparkles size={22} />}
            title="Tidak ada rekomendasi pada filter ini"
            description="Ubah filter status atau prioritas untuk melihat rekomendasi lainnya."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter('semua');
                  setPriorityFilter('');
                }}
              >
                Reset filter
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((recommendation, index) => (
            <Card
              key={recommendation.id}
              padding="lg"
              className={`relative overflow-hidden border-l-4 ${
                recommendation.priority === 'tinggi'
                  ? 'border-l-red-400'
                  : recommendation.priority === 'sedang'
                    ? 'border-l-amber-400'
                    : 'border-l-slate-300'
              }`}
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/[0.06] text-sm font-extrabold text-navy">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge priority={recommendation.priority} />
                      <RecommendationStatusBadge status={recommendation.status} />
                      <Badge tone="neutral">{recommendation.category}</Badge>
                      <span className="text-[11px] text-muted">Diperbarui {formatShortDate(recommendation.updatedAt)}</span>
                    </div>
                    <h3 className="mt-2 text-base font-bold leading-snug tracking-tight text-ink">
                      {recommendation.title}
                    </h3>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 lg:pl-4">
                  {recommendation.status !== 'diterapkan' && (
                    <Button
                      size="sm"
                      icon={<CheckCircle2 size={14} />}
                      onClick={() => changeStatus(recommendation, 'diterapkan')}
                    >
                      Tandai diterapkan
                    </Button>
                  )}
                  {recommendation.status !== 'ditunda' && (
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Clock3 size={14} />}
                      onClick={() => changeStatus(recommendation, 'ditunda')}
                    >
                      Tunda
                    </Button>
                  )}
                  {recommendation.status !== 'baru' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<RotateCcw size={14} />}
                      onClick={() => changeStatus(recommendation, 'baru')}
                    >
                      Tandai baru
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-5 grid gap-3 lg:grid-cols-2">
                <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    <TriangleAlert size={13} /> Permasalahan
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink">{recommendation.problem}</p>
                </div>

                <div className="rounded-xl border border-navy/15 bg-navy/[0.035] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy">
                    <Lightbulb size={13} /> Rekomendasi tindakan
                  </p>
                  <p className="mt-2 text-[13px] font-medium leading-relaxed text-ink">{recommendation.action}</p>
                </div>

                <div className="rounded-xl border border-line bg-canvas/50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Alasan rekomendasi</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{recommendation.reason}</p>
                </div>

                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    <TrendingUp size={13} /> Potensi dampak
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink">{recommendation.impact}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
