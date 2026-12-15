import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  PackageCheck,
  PackageX,
  Sparkles,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeading } from '../../components/ui/Card';
import { Toggle } from '../../components/ui/Toggle';
import {
  getBusinessCategory,
  getBusinessTemplate,
  getRecommendedConfiguration,
  getScaleMeta,
  getSpecializationLabel,
} from '../../data/businessMaster';
import type { OnboardingContextValue } from '../../layouts/OnboardingLayout';
import { getCategories } from '../../services/storage';
import type { AttributeType, EnabledFeatures } from '../../types';
import { OnboardingFooter } from './OnboardingFooter';
import { OnboardingHeader } from './OnboardingHeader';

const attributeTypeLabels: Record<AttributeType, string> = {
  text: 'Text',
  number: 'Number',
  dropdown: 'Dropdown',
  date: 'Date',
  boolean: 'Boolean',
};

export function ConfigurationStep() {
  const { draft, updateDraft, goTo, editMode } = useOutletContext<OnboardingContextValue>();

  const template = useMemo(
    () => getBusinessTemplate(draft.businessCategory, draft.businessSubCategory),
    [draft.businessCategory, draft.businessSubCategory],
  );
  const recommended = useMemo(
    () => getRecommendedConfiguration(template, draft.scale),
    [template, draft.scale],
  );
  const scaleMeta = getScaleMeta(draft.scale);
  const category = getBusinessCategory(draft.businessCategory);
  const specialization = getSpecializationLabel(
    draft.businessCategory,
    draft.businessSubCategory,
    draft.customBusinessType,
  );

  const existingCategories = useMemo(() => getCategories(), []);
  const existingProductKeys = new Set(
    existingCategories.filter((item) => item.scope === 'product').map((item) => item.name.trim().toLowerCase()),
  );
  const existingActivityKeys = new Set(
    existingCategories.filter((item) => item.scope === 'activity').map((item) => item.name.trim().toLowerCase()),
  );
  const hasAnyExistingProduct = existingCategories.some((item) => item.scope === 'product');

  const [selectedNames, setSelectedNames] = useState<string[]>(() => {
    if (draft.selectedTemplateCategories) return draft.selectedTemplateCategories;
    return recommended.productCategories
      .filter((item) => !existingProductKeys.has(item.name.trim().toLowerCase()))
      .map((item) => item.name);
  });
  const [stockManagement, setStockManagement] = useState<boolean>(
    draft.stockManagement ?? recommended.stockManagement,
  );
  const [features, setFeatures] = useState<EnabledFeatures>(
    () => draft.enabledFeatures ?? recommended.enabledFeatures,
  );
  const [error, setError] = useState('');

  const toggleCategory = (name: string) => {
    setError('');
    setSelectedNames((previous) =>
      previous.includes(name) ? previous.filter((item) => item !== name) : [...previous, name],
    );
  };

  const handleContinue = () => {
    if (selectedNames.length === 0 && !(editMode && hasAnyExistingProduct)) {
      setError('Pilih minimal satu kategori produk/layanan yang ingin disiapkan.');
      return;
    }
    updateDraft({
      selectedTemplateCategories: selectedNames,
      stockManagement,
      enabledFeatures: { ...features, stockManagement },
      configurationReady: true,
    });
    goTo('confirmation');
  };

  return (
    <div className="animate-fade-up">
      <OnboardingHeader
        stepNumber={4}
        title="Konfigurasi Pencatatan"
        description="Berikut rekomendasi konfigurasi berdasarkan jenis usaha dan skala yang Anda pilih. Tinjau dan sesuaikan sebelum konfigurasi diterapkan."
      />

      <div className="space-y-5">
        <Card padding="lg" className="border-navy/10 bg-navy/[0.025]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                <Sparkles size={18} />
              </span>
              <div>
                <h2 className="text-base font-bold tracking-tight text-ink">Rekomendasi Konfigurasi</h2>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
                  Disusun dari jenis usaha dan skala usaha yang Anda pilih. Semua kategori dan atribut hanyalah template
                  awal yang dapat Anda ubah kapan saja.
                </p>
              </div>
            </div>
            <Badge tone="navy">{scaleMeta.complexityLabel}</Badge>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-surface px-3.5 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Skala usaha</p>
              <p className="mt-1 text-xs font-bold text-ink">{scaleMeta.label}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">{scaleMeta.shortDescription}</p>
            </div>
            <div className="rounded-xl border border-line bg-surface px-3.5 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Jenis usaha</p>
              <p className="mt-1 text-xs font-bold text-ink">
                {category?.name ?? 'Lainnya'} · {specialization}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">Menentukan template pencatatan awal.</p>
            </div>
            <div className="rounded-xl border border-line bg-surface px-3.5 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Fokus pencatatan</p>
              <p className="mt-1 text-xs font-bold text-ink">{template.productLabel}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">{template.productAnalysisTitle}</p>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeading
            title={`${template.productCategoryHeading} yang direkomendasikan`}
            description="Pilih kategori yang ingin disiapkan. Setelah setup selesai, Anda dapat menambah, mengedit, menghapus, atau mengarsipkan kategori dan atributnya."
            action={
              <Badge tone="neutral">
                {selectedNames.length} dari {template.productCategories.length} dipilih
              </Badge>
            }
          />

          <div className="grid gap-3">
            {template.productCategories.map((templateCategory) => {
              const isExisting = existingProductKeys.has(templateCategory.name.trim().toLowerCase());
              const isSelected = selectedNames.includes(templateCategory.name);
              return (
                <button
                  key={templateCategory.name}
                  type="button"
                  disabled={isExisting}
                  aria-pressed={isSelected || isExisting}
                  onClick={() => toggleCategory(templateCategory.name)}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${
                    isExisting
                      ? 'cursor-default border-line bg-canvas/50'
                      : isSelected
                        ? 'border-navy bg-navy/[0.025] shadow-sm shadow-navy/10'
                        : 'border-line bg-surface hover:border-navy/25 hover:bg-canvas/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          isExisting
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                            : isSelected
                              ? 'border-navy bg-navy text-white'
                              : 'border-line bg-surface text-transparent'
                        }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <div>
                        <p className="text-[13px] font-bold text-ink">{templateCategory.name}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{templateCategory.description}</p>
                      </div>
                    </div>
                    {isExisting ? (
                      <Badge tone="success" dot>
                        Sudah tersedia
                      </Badge>
                    ) : (
                      <Badge tone={isSelected ? 'navy' : 'neutral'}>{isSelected ? 'Dipilih' : 'Tidak dipilih'}</Badge>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-3">
                    {templateCategory.attributes.map((attribute) => (
                      <span
                        key={attribute.name}
                        className="rounded-md bg-canvas px-2 py-0.5 text-[10px] font-medium text-muted"
                      >
                        {attribute.name}
                        {attribute.required ? ' *' : ''} · {attributeTypeLabels[attribute.type]}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
          {error && <p className="mt-3 text-xs font-medium text-amber-700">{error}</p>}

          <div className="mt-5 border-t border-line pt-5">
            <p className="text-xs font-bold text-ink">Kategori aktivitas yang ikut disiapkan</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
              Kategori berikut digunakan pada menu Pencatatan Aktivitas agar langsung relevan dengan usaha Anda.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {template.activityCategories.map((templateCategory) => {
                const isExisting = existingActivityKeys.has(templateCategory.name.trim().toLowerCase());
                return (
                  <div
                    key={templateCategory.name}
                    className="rounded-xl border border-line bg-canvas/40 px-3.5 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                        <CheckCircle2 size={14} className="text-navy" />
                        {templateCategory.name}
                      </p>
                      {isExisting && <Badge tone="success">Sudah ada</Badge>}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{templateCategory.description}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {templateCategory.attributes.map((attribute) => (
                        <span
                          key={attribute.name}
                          className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-medium text-muted"
                        >
                          {attribute.name} · {attributeTypeLabels[attribute.type]}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card padding="lg">
            <CardHeading
              title="Pengelolaan Stok"
              description="Pengelolaan stok bersifat opsional dan dapat diubah kapan saja melalui Pengaturan."
            />
            <div className="space-y-2.5">
              {[
                {
                  value: true,
                  title: 'Aktifkan Stock Management',
                  description: 'Siapkan pencatatan ketersediaan produk untuk mendukung pengelolaan stok.',
                  icon: PackageCheck,
                },
                {
                  value: false,
                  title: 'Nonaktifkan Stock Management',
                  description: 'Fokus pada pencatatan aktivitas dan analisis performa tanpa pengelolaan stok.',
                  icon: PackageX,
                },
              ].map((option) => {
                const Icon = option.icon;
                const isSelected = stockManagement === option.value;
                const isRecommended = recommended.stockManagement === option.value;
                return (
                  <button
                    key={option.title}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setStockManagement(option.value)}
                    className={`flex w-full items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-navy bg-navy/[0.03]'
                        : 'border-line bg-surface hover:border-navy/25 hover:bg-canvas/50'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isSelected ? 'bg-navy text-white' : 'bg-navy/[0.06] text-navy'
                      }`}
                    >
                      <Icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-ink">{option.title}</span>
                        {isRecommended && <Badge tone="navy">Disarankan</Badge>}
                      </span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-muted">
                        {option.description}
                      </span>
                    </span>
                    <span
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        isSelected ? 'border-navy bg-navy text-white' : 'border-line text-transparent'
                      }`}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                  </button>
                );
              })}
            </div>
            {template.stockRecommendation === 'disabled' && (
              <p className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-sky-800">
                Usaha jasa umumnya tidak memerlukan pengelolaan stok. Pengaturan ini dinonaktifkan secara default, tetapi
                Anda tetap bisa mengaktifkannya jika diperlukan.
              </p>
            )}
          </Card>

          <Card padding="lg">
            <CardHeading
              title="Fitur Tampilan"
              description="Sesuaikan tingkat kompleksitas tampilan. Tidak ada fitur yang dikunci berdasarkan skala usaha."
            />
            <div className="divide-y divide-line">
              <FeatureToggleRow
                title="Analisis lanjutan"
                description="Tampilkan perbandingan periode dan indikator tambahan di halaman Analisis Bisnis."
                recommended={recommended.enabledFeatures.advancedAnalysis}
                recommendedLabel={`Disarankan untuk skala ${scaleMeta.label.toLowerCase()}`}
                checked={features.advancedAnalysis}
                onChange={(value) => setFeatures((previous) => ({ ...previous, advancedAnalysis: value }))}
              />
              <FeatureToggleRow
                title="Business insights"
                description="Tampilkan ringkasan kondisi, perhatian, dan peluang di Dashboard serta Analisis Bisnis."
                recommended={recommended.enabledFeatures.businessInsights}
                recommendedLabel={`Disarankan untuk skala ${scaleMeta.label.toLowerCase()}`}
                checked={features.businessInsights}
                onChange={(value) => setFeatures((previous) => ({ ...previous, businessInsights: value }))}
              />
            </div>
            <p className="mt-4 rounded-xl border border-line bg-canvas/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
              Skala usaha hanya memengaruhi rekomendasi awal. Anda dapat mengaktifkan atau menonaktifkan fitur ini
              kapan saja melalui halaman Pengaturan.
            </p>
          </Card>
        </div>
      </div>

      <OnboardingFooter
        onPrevious={() => goTo('business-type')}
        onContinue={handleContinue}
        incomplete={Boolean(error)}
        note="Template dapat diubah di Kategori & Atribut."
      />
    </div>
  );
}

function FeatureToggleRow({
  title,
  description,
  recommended,
  recommendedLabel,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  recommended: boolean;
  recommendedLabel: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-bold text-ink">{title}</p>
          {checked === recommended && <Badge tone="navy">{recommendedLabel}</Badge>}
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}
