import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Building, Building2, Check, Factory, Store } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { businessScales } from '../../data/businessMaster';
import type { OnboardingContextValue } from '../../layouts/OnboardingLayout';
import type { BusinessScale } from '../../types';
import { OnboardingFooter } from './OnboardingFooter';
import { OnboardingHeader } from './OnboardingHeader';

const scaleIcons = {
  store: Store,
  building2: Building2,
  building: Building,
  factory: Factory,
};

export function BusinessScaleStep() {
  const { draft, updateDraft, goTo } = useOutletContext<OnboardingContextValue>();
  const [selected, setSelected] = useState<BusinessScale | ''>(draft.scale);
  const [error, setError] = useState('');

  const chooseScale = (scale: BusinessScale) => {
    if (scale === selected) return;
    setSelected(scale);
    setError('');
    updateDraft({
      scale,
      configurationReady: false,
      selectedTemplateCategories: null,
      stockManagement: null,
      enabledFeatures: null,
    });
  };

  const handleContinue = () => {
    if (!selected) {
      setError('Pilih satu skala usaha terlebih dahulu agar rekomendasi konfigurasi dapat disusun.');
      return;
    }
    goTo('business-type');
  };

  return (
    <div className="animate-fade-up">
      <OnboardingHeader
        stepNumber={2}
        title="Skala Usaha"
        description="Pilih gambaran ukuran usaha Anda saat ini. Skala membantu KASANA merekomendasikan konfigurasi awal yang sesuai, bukan membatasi fitur yang bisa Anda gunakan."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {businessScales.map((scale) => {
          const Icon = scaleIcons[scale.iconKey];
          const isSelected = selected === scale.id;
          return (
            <button
              key={scale.id}
              type="button"
              onClick={() => chooseScale(scale.id)}
              aria-pressed={isSelected}
              className={`group relative overflow-hidden rounded-2xl border-2 bg-surface p-5 text-left transition-all duration-200 ${
                isSelected
                  ? 'border-navy bg-navy/[0.025] shadow-lg shadow-navy/10'
                  : 'border-line hover:-translate-y-0.5 hover:border-navy/25 hover:shadow-md hover:shadow-slate-900/5'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`relative flex h-24 w-full items-center justify-center overflow-hidden rounded-xl ${
                    isSelected ? 'bg-navy text-white' : 'bg-canvas text-navy'
                  }`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 opacity-70 ${
                      isSelected
                        ? 'bg-[radial-gradient(circle_at_80%_0%,rgba(125,211,252,0.28),transparent_45%)]'
                        : 'bg-[radial-gradient(circle_at_80%_0%,rgba(20,45,80,0.07),transparent_45%)]'
                    }`}
                  />
                  <Icon size={34} strokeWidth={1.6} className="relative z-10" />
                  <span
                    className={`absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isSelected ? 'bg-white/15 text-white' : 'bg-white text-muted shadow-sm'
                    }`}
                  >
                    {scale.complexityLabel}
                  </span>
                </div>
                <span
                  className={`absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                    isSelected ? 'border-navy bg-navy text-white' : 'border-line bg-surface text-transparent'
                  }`}
                >
                  <Check size={14} strokeWidth={3} />
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <h3 className="text-base font-extrabold tracking-tight text-ink">{scale.label}</h3>
                {scale.id === 'kecil' && <Badge tone="navy">Umum untuk UMKM</Badge>}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">{scale.shortDescription}</p>

              <ul className="mt-4 space-y-1.5 border-t border-line pt-3.5">
                {scale.characteristics.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                    <span
                      className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${isSelected ? 'bg-navy' : 'bg-slate-300'}`}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-[11px] leading-relaxed text-sky-800">
        Skala usaha hanya memengaruhi rekomendasi konfigurasi awal dan tingkat kompleksitas tampilan yang disarankan.
        Anda tetap dapat mengaktifkan atau menonaktifkan fitur secara mandiri kapan saja.
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          {error}
        </div>
      )}

      <OnboardingFooter
        onPrevious={() => goTo('business-profile')}
        onContinue={handleContinue}
        note="Pilih satu skala usaha."
      />
    </div>
  );
}
