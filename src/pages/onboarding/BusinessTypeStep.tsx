import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Briefcase,
  Check,
  Factory,
  Shapes,
  Shirt,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeading } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import {
  businessCategories,
  getBusinessCategory,
  getSpecializationLabel,
} from '../../data/businessMaster';
import type { OnboardingContextValue } from '../../layouts/OnboardingLayout';
import type { BusinessCategoryId } from '../../types';
import { OnboardingFooter } from './OnboardingFooter';
import { OnboardingHeader } from './OnboardingHeader';

const categoryIcons = {
  fashion: Shirt,
  kuliner: UtensilsCrossed,
  retail: ShoppingBag,
  jasa: Briefcase,
  produksi: Factory,
  lainnya: Shapes,
};

export function BusinessTypeStep() {
  const { draft, updateDraft, goTo } = useOutletContext<OnboardingContextValue>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [incomplete, setIncomplete] = useState(false);

  const selectedCategory = useMemo(
    () => getBusinessCategory(draft.businessCategory),
    [draft.businessCategory],
  );

  const requiresCustom =
    draft.businessCategory === 'lainnya' ||
    draft.businessSubCategory === 'other' ||
    draft.businessSubCategory === 'custom-business-type';

  const chooseCategory = (categoryId: BusinessCategoryId) => {
    if (categoryId === draft.businessCategory) return;
    const category = getBusinessCategory(categoryId);
    const defaultSub = categoryId === 'lainnya' ? category?.subCategories[0]?.id ?? '' : '';
    updateDraft({
      businessCategory: categoryId,
      businessSubCategory: defaultSub,
      customBusinessType: '',
      configurationReady: false,
      selectedTemplateCategories: null,
      stockManagement: null,
      enabledFeatures: null,
    });
    setErrors({});
    setIncomplete(false);
  };

  const chooseSubCategory = (subCategoryId: string) => {
    if (subCategoryId === draft.businessSubCategory) return;
    const subRequiresCustom =
      draft.businessCategory === 'lainnya' ||
      subCategoryId === 'other' ||
      subCategoryId === 'custom-business-type';
    updateDraft({
      businessSubCategory: subCategoryId,
      customBusinessType: subRequiresCustom ? draft.customBusinessType : '',
      configurationReady: false,
      selectedTemplateCategories: null,
      stockManagement: null,
      enabledFeatures: null,
    });
    setErrors({});
    setIncomplete(false);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!draft.businessCategory) next.category = 'Pilih kategori utama usaha terlebih dahulu.';
    if (draft.businessCategory && !draft.businessSubCategory) {
      next.subCategory = 'Pilih spesialisasi usaha yang paling sesuai.';
    }
    if (
      draft.businessCategory &&
      draft.businessSubCategory &&
      requiresCustom &&
      draft.customBusinessType.trim().length < 3
    ) {
      next.customBusinessType = 'Tuliskan jenis usaha custom minimal 3 karakter.';
    }
    setErrors(next);
    const ok = Object.keys(next).length === 0;
    setIncomplete(!ok);
    return ok;
  };

  const handleContinue = () => {
    if (!validate()) return;
    goTo('configuration');
  };

  const specializationPreview =
    draft.businessCategory && draft.businessSubCategory
      ? getSpecializationLabel(draft.businessCategory, draft.businessSubCategory, draft.customBusinessType)
      : '';

  return (
    <div className="animate-fade-up">
      <OnboardingHeader
        stepNumber={3}
        title="Jenis Usaha"
        description="Pilih kategori utama lalu spesialisasi usaha Anda. Pilihan ini menentukan template kategori dan atribut awal yang relevan."
      />

      <div className="space-y-5">
        <Card padding="lg">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
              1
            </span>
            <CardHeading
              title="Pilih kategori utama"
              description="Pilih satu kelompok usaha yang paling menggambarkan kegiatan Anda."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {businessCategories.map((category) => {
              const Icon = categoryIcons[category.id];
              const isSelected = draft.businessCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseCategory(category.id)}
                  className={`relative rounded-xl border-2 p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-navy bg-navy/[0.03] shadow-md shadow-navy/10'
                      : 'border-line bg-surface hover:-translate-y-0.5 hover:border-navy/25 hover:shadow-sm'
                  }`}
                >
                  <span
                    className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border ${
                      isSelected ? 'border-navy bg-navy text-white' : 'border-line text-transparent'
                    }`}
                  >
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      isSelected ? 'bg-navy text-white' : 'bg-navy/[0.06] text-navy'
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-3 text-sm font-bold tracking-tight text-ink">{category.name}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">{category.description}</p>
                </button>
              );
            })}
          </div>
          {errors.category && <p className="mt-3 text-xs font-medium text-amber-700">{errors.category}</p>}
        </Card>

        {selectedCategory ? (
          <Card padding="lg" className="animate-fade-up">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                2
              </span>
              <CardHeading
                title={`Pilih spesialisasi ${selectedCategory.name}`}
                description="Spesialisasi memperhalus template pencatatan yang nanti direkomendasikan."
                action={specializationPreview ? <Badge tone="navy">{specializationPreview}</Badge> : undefined}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {selectedCategory.subCategories.map((subCategory) => {
                const isSelected = draft.businessSubCategory === subCategory.id;
                return (
                  <button
                    key={subCategory.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => chooseSubCategory(subCategory.id)}
                    className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-navy bg-navy/[0.03]'
                        : 'border-line bg-surface hover:border-navy/25 hover:bg-canvas/60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        isSelected ? 'border-navy bg-navy text-white' : 'border-line text-transparent'
                      }`}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-ink">{subCategory.name}</span>
                      {subCategory.description && (
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                          {subCategory.description}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.subCategory && <p className="mt-3 text-xs font-medium text-amber-700">{errors.subCategory}</p>}

            {requiresCustom && (
              <div className="mt-4 animate-fade-up rounded-xl border border-navy/10 bg-navy/[0.025] p-4">
                <p className="text-xs font-bold text-ink">Jenis usaha custom</p>
                <p className="mb-3 mt-0.5 text-[11px] leading-relaxed text-muted">
                  Tidak menemukan yang cocok? Tuliskan sendiri jenis usaha Anda. Template dasar tetap menggunakan
                  kategori {selectedCategory.name}.
                </p>
                <Input
                  label="Nama jenis usaha"
                  required
                  placeholder={
                    selectedCategory.id === 'lainnya'
                      ? 'Contoh: Studio Foto Keluarga'
                      : 'Contoh: Toko Kopi Spesialti'
                  }
                  value={draft.customBusinessType}
                  error={errors.customBusinessType}
                  onChange={(event) => updateDraft({ customBusinessType: event.target.value })}
                />
              </div>
            )}
          </Card>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-5 py-6 text-center">
            <p className="text-xs font-medium text-muted">
              Pilih kategori utama terlebih dahulu untuk menampilkan pilihan spesialisasi usaha.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-[11px] leading-relaxed text-sky-800">
        Daftar spesialisasi di atas bukan batasan. Anda selalu dapat menambah, mengubah, atau mengarsipkan kategori
        dan atribut setelah setup selesai.
      </div>

      <OnboardingFooter
        onPrevious={() => goTo('business-scale')}
        onContinue={handleContinue}
        incomplete={incomplete}
        note="Jenis usaha dapat diubah lewat Pengaturan."
      />
    </div>
  );
}
