import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Building2,
  CalendarRange,
  CheckCircle2,
  Clock,
  Lightbulb,
  Mail,
  MapPin,
  Package,
  Phone,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeading } from '../../components/ui/Card';
import { useToast } from '../../hooks/useToast';
import {
  getBusinessCategory,
  getBusinessTemplate,
  getRecommendedConfiguration,
  getScaleMeta,
  getSpecializationLabel,
} from '../../data/businessMaster';
import type { OnboardingContextValue } from '../../layouts/OnboardingLayout';
import { finalizeOnboarding } from '../../services/onboarding';
import { OnboardingFooter } from './OnboardingFooter';
import { OnboardingHeader } from './OnboardingHeader';

export function ConfirmationStep() {
  const { user, draft, goTo, editMode } = useOutletContext<OnboardingContextValue>();
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(false);

  const template = getBusinessTemplate(draft.businessCategory, draft.businessSubCategory);
  const recommended = getRecommendedConfiguration(template, draft.scale);
  const scaleMeta = getScaleMeta(draft.scale);
  const category = getBusinessCategory(draft.businessCategory);
  const specialization = getSpecializationLabel(
    draft.businessCategory,
    draft.businessSubCategory,
    draft.customBusinessType,
  );
  const selectedProductCategories =
    draft.selectedTemplateCategories ?? recommended.productCategories.map((item) => item.name);
  const features = draft.enabledFeatures ?? recommended.enabledFeatures;
  const stockEnabled = draft.stockManagement ?? recommended.stockManagement;

  const handleFinish = () => {
    setLoading(true);
    window.setTimeout(() => {
      finalizeOnboarding({ draft, user, editMode });
      setLoading(false);
      pushToast(
        editMode ? 'Konfigurasi usaha berhasil diperbarui.' : 'Setup usaha selesai. Selamat datang di KASANA.',
        'success',
      );
      navigate(editMode ? '/settings' : '/dashboard', { replace: true });
    }, 450);
  };

  return (
    <div className="animate-fade-up">
      <OnboardingHeader
        stepNumber={5}
        title="Konfirmasi Konfigurasi"
        description="Periksa kembali informasi usaha dan konfigurasi pencatatan. Anda dapat kembali ke tahap sebelumnya untuk melakukan penyesuaian."
      />

      <div className="space-y-5">
        <Card padding="lg">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
              <Building2 size={17} />
            </span>
            <CardHeading title="Profil Usaha" description="Informasi dasar yang akan ditampilkan di KASANA." />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SummaryRow icon={<Building2 size={14} />} label="Nama usaha" value={draft.businessName} />
            <SummaryRow
              icon={<Sparkles size={14} />}
              label="Jenis usaha"
              value={`${category?.name ?? 'Lainnya'} · ${specialization}`}
            />
            <SummaryRow
              icon={<Package size={14} />}
              label="Skala usaha"
              value={`${scaleMeta.label} — ${scaleMeta.complexityLabel}`}
            />
            <SummaryRow icon={<CalendarRange size={14} />} label="Tahun berdiri" value={`${draft.foundedYear}`} />
            <SummaryRow icon={<MapPin size={14} />} label="Lokasi" value={draft.location} className="sm:col-span-2" />
            <SummaryRow
              icon={<UserRound size={14} />}
              label="Pemilik"
              value={`${draft.ownerName} · ${draft.ownerPhone}`}
            />
            <SummaryRow icon={<Mail size={14} />} label="Email pemilik" value={draft.ownerEmail} />
            <div className="sm:col-span-2">
              <div className="rounded-xl border border-line bg-canvas/50 p-3.5">
                <div className="flex items-center gap-2 text-muted">
                  <Phone size={14} />
                  <p className="text-[10px] font-bold uppercase tracking-wider">Deskripsi usaha</p>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">{draft.description}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
              <CheckCircle2 size={17} />
            </span>
            <CardHeading
              title="Konfigurasi Pencatatan"
              description="Template awal yang akan disiapkan untuk usaha Anda."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-canvas/40 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {template.productCategoryHeading}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedProductCategories.length === 0 ? (
                  <span className="text-xs text-muted">Menggunakan kategori yang sudah ada.</span>
                ) : (
                  selectedProductCategories.map((name) => (
                    <Badge key={name} tone="navy">
                      {name}
                    </Badge>
                  ))
                )}
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
                Atribut template seperti{' '}
                {template.productCategories[0]?.attributes.map((attribute) => attribute.name).join(', ') ?? '-'} ikut
                disiapkan dan dapat diedit di menu Kategori & Atribut.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-canvas/40 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Kategori aktivitas</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {template.activityCategories.map((item) => (
                  <Badge key={item.name} tone="neutral">
                    {item.name}
                  </Badge>
                ))}
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
                Kategori aktivitas siap dipakai di menu Pencatatan Aktivitas dan dapat disesuaikan kapan saja.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <FeatureSummary
              icon={stockEnabled ? <Package size={15} /> : <Clock size={15} />}
              label="Pengelolaan stok"
              value={stockEnabled ? 'Aktif' : 'Nonaktif'}
              tone={stockEnabled ? 'success' : 'neutral'}
            />
            <FeatureSummary
              icon={<Sparkles size={15} />}
              label="Analisis lanjutan"
              value={features.advancedAnalysis ? 'Aktif' : 'Nonaktif'}
              tone={features.advancedAnalysis ? 'success' : 'neutral'}
            />
            <FeatureSummary
              icon={<Lightbulb size={15} />}
              label="Business insights"
              value={features.businessInsights ? 'Aktif' : 'Nonaktif'}
              tone={features.businessInsights ? 'success' : 'neutral'}
            />
          </div>
        </Card>

        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3.5 text-[11px] leading-relaxed text-sky-800">
          <p className="flex items-start gap-2">
            <Sparkles size={14} className="mt-0.5 shrink-0" />
            <span>
              Konfigurasi ini akan disimpan khusus untuk akun <strong>{user.email}</strong>. Anda tetap dapat mengubah
              profil usaha, jenis usaha, skala, pengelolaan stok, fitur tampilan, serta kategori dan atribut melalui
              halaman Pengaturan dan Kategori & Atribut.
            </span>
          </p>
        </div>
      </div>

      <OnboardingFooter
        onPrevious={() => goTo('configuration')}
        onContinue={handleFinish}
        loading={loading}
        continueLabel={editMode ? 'Simpan Perubahan' : 'Selesaikan Setup'}
        note={editMode ? 'Perubahan mempertahankan data yang sudah ada.' : 'Data tersimpan lokal di browser.'}
      />
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  value,
  className = '',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-line bg-canvas/50 p-3.5 ${className}`}>
      <div className="flex items-center gap-2 text-muted">
        {icon}
        <p className="text-[10px] font-bold uppercase tracking-wider">{label}</p>
      </div>
      <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-ink">{value}</p>
    </div>
  );
}

function FeatureSummary({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: 'success' | 'neutral';
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy/[0.06] text-navy">{icon}</span>
        <p className="text-xs font-semibold text-ink">{label}</p>
      </div>
      <Badge tone={tone} dot>
        {value}
      </Badge>
    </div>
  );
}
