import { useCallback, useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, LogOut, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  createDefaultDraft,
  getBusinessConfiguration,
  getOnboardingDraft,
  isOnboardingCompleted,
  saveOnboardingDraft,
} from '../services/businessConfig';
import { buildEditDraft } from '../services/onboarding';
import { getBusinessProfile } from '../services/storage';
import type { OnboardingDraft, SessionUser } from '../types';
import { initials } from '../utils/format';

export interface OnboardingStepMeta {
  slug: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface OnboardingContextValue {
  user: SessionUser;
  draft: OnboardingDraft;
  updateDraft: (patch: Partial<OnboardingDraft>) => void;
  editMode: boolean;
  goTo: (slug: string) => void;
  steps: OnboardingStepMeta[];
}

export const onboardingSteps: OnboardingStepMeta[] = [
  { slug: 'business-profile', label: 'Profil Usaha', shortLabel: 'Profil', description: 'Informasi dasar usaha Anda' },
  { slug: 'business-scale', label: 'Skala Usaha', shortLabel: 'Skala', description: 'Pilih ukuran usaha saat ini' },
  { slug: 'business-type', label: 'Jenis Usaha', shortLabel: 'Jenis', description: 'Tentukan kategori dan spesialisasi' },
  { slug: 'configuration', label: 'Konfigurasi', shortLabel: 'Konfigurasi', description: 'Tinjau rekomendasi pencatatan' },
  { slug: 'confirmation', label: 'Konfirmasi', shortLabel: 'Konfirmasi', description: 'Periksa dan selesaikan setup' },
];

const withMode = (slug: string, editMode: boolean) => `/onboarding/${slug}${editMode ? '?mode=edit' : ''}`;

const isProfileComplete = (draft: OnboardingDraft) =>
  Boolean(
    draft.businessName.trim() &&
      draft.description.trim().length >= 20 &&
      draft.location.trim() &&
      draft.foundedYear &&
      draft.ownerName.trim() &&
      draft.ownerEmail.trim() &&
      draft.ownerPhone.trim(),
  );

const isTypeComplete = (draft: OnboardingDraft) => {
  if (!draft.businessCategory || !draft.businessSubCategory) return false;
  const needsCustom =
    draft.businessCategory === 'lainnya' ||
    draft.businessSubCategory === 'other' ||
    draft.businessSubCategory === 'custom-business-type';
  if (needsCustom) return draft.customBusinessType.trim().length >= 3;
  return true;
};

function getEarliestIncomplete(draft: OnboardingDraft): string | null {
  if (!isProfileComplete(draft)) return 'business-profile';
  if (!draft.scale) return 'business-scale';
  if (!isTypeComplete(draft)) return 'business-type';
  if (!draft.configurationReady) return 'configuration';
  return null;
}

function OnboardingLayoutInner({ user }: { user: SessionUser }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { pushToast } = useToast();
  const editMode = new URLSearchParams(location.search).get('mode') === 'edit';
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [draft, setDraft] = useState<OnboardingDraft>(() => {
    const mode = editMode ? 'edit' : 'new';
    const saved = getOnboardingDraft(user.id, mode);
    if (saved) return saved;
    const initial = editMode
      ? buildEditDraft(user, getBusinessConfiguration(user.id), getBusinessProfile())
      : createDefaultDraft(user);
    saveOnboardingDraft(user.id, mode, initial);
    return initial;
  });

  const updateDraft = useCallback(
    (patch: Partial<OnboardingDraft>) => {
      setDraft((previous) => {
        const next = { ...previous, ...patch };
        saveOnboardingDraft(user.id, editMode ? 'edit' : 'new', next);
        return next;
      });
    },
    [user.id, editMode],
  );

  const goTo = useCallback(
    (slug: string) => navigate(withMode(slug, editMode)),
    [navigate, editMode],
  );

  const slug = location.pathname.split('/onboarding/')[1]?.split('/')[0] ?? 'business-profile';
  const activeIndex = Math.max(
    0,
    onboardingSteps.findIndex((step) => step.slug === slug),
  );
  const currentStep = onboardingSteps[activeIndex];

  const contextValue = useMemo<OnboardingContextValue>(
    () => ({ user, draft, updateDraft, editMode, goTo, steps: onboardingSteps }),
    [user, draft, updateDraft, editMode, goTo],
  );

  if (isOnboardingCompleted(user.id) && !editMode) {
    return <Navigate to="/dashboard" replace />;
  }

  const earliestIncomplete = getEarliestIncomplete(draft);
  if (earliestIncomplete) {
    const earliestIndex = onboardingSteps.findIndex((step) => step.slug === earliestIncomplete);
    if (activeIndex > earliestIndex) {
      return <Navigate to={withMode(earliestIncomplete, editMode)} replace />;
    }
  }

  const handleLogout = () => {
    logout();
    pushToast('Anda telah keluar dari KASANA.', 'info');
    navigate('/login', { replace: true });
  };

  const progress = ((activeIndex + 1) / onboardingSteps.length) * 100;

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[360px_1fr]">
      <aside className="relative hidden flex-col overflow-hidden bg-gradient-to-b from-navy via-[#132B4D] to-navy-deep p-8 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(125,211,252,0.14),transparent_42%)]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-navy">
            K
          </div>
          <div>
            <p className="text-base font-extrabold tracking-[0.02em] text-white">KASANA</p>
            <p className="text-[10px] font-medium text-white/45">Kas Usaha dengan Analisa</p>
          </div>
        </div>

        <div className="relative z-10 mt-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-200/80">
            {editMode ? 'Ubah Konfigurasi' : 'Setup Awal Usaha'}
          </p>
          <h1 className="mt-2 text-[24px] font-extrabold leading-snug tracking-[-0.02em] text-white">
            {editMode ? 'Sesuaikan KASANA dengan usaha Anda.' : 'Kenalkan usaha Anda pada KASANA.'}
          </h1>
          <p className="mt-2.5 text-[13px] leading-relaxed text-white/55">
            Lima langkah singkat untuk menyiapkan kategori, atribut, dan tampilan dashboard yang relevan dengan jenis
            usaha Anda.
          </p>
        </div>

        <ol className="relative z-10 mt-8 space-y-2">
          {onboardingSteps.map((step, index) => {
            const isActive = index === activeIndex;
            const isDone = index < activeIndex;
            return (
              <li
                key={step.slug}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-all ${
                  isActive
                    ? 'border-white/15 bg-white/[0.10] shadow-sm'
                    : 'border-transparent bg-transparent'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    isActive
                      ? 'bg-sky-300 text-navy'
                      : isDone
                        ? 'bg-emerald-400/20 text-emerald-300'
                        : 'bg-white/[0.07] text-white/40'
                  }`}
                >
                  {isDone ? <Check size={14} /> : index + 1}
                </span>
                <div className="min-w-0">
                  <p className={`text-[13px] font-semibold ${isActive ? 'text-white' : isDone ? 'text-white/70' : 'text-white/40'}`}>
                    {step.label}
                  </p>
                  <p className={`truncate text-[10px] ${isActive ? 'text-white/55' : 'text-white/25'}`}>
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="relative z-10 mt-auto rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <p className="flex items-center gap-2 text-[11px] font-medium leading-relaxed text-white/50">
            <ShieldCheck size={14} className="shrink-0 text-emerald-300" />
            Konfigurasi disimpan lokal di browser dan terpisah untuk setiap pengguna.
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-surface/90 px-5 py-4 backdrop-blur lg:px-10">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-sm font-extrabold text-white">
              K
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-wide text-navy">KASANA</p>
              <p className="text-[10px] text-muted">Setup Usaha</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-xs lg:flex">
            <span className="font-medium text-muted">{editMode ? 'Ubah Konfigurasi Usaha' : 'Setup Awal Usaha'}</span>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-ink">{currentStep.label}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-[10px] font-bold text-white">
                {initials(user.name)}
              </span>
              <span className="text-xs font-semibold text-ink">{user.name}</span>
            </div>
            {editMode ? (
              <Button
                variant="outline"
                size="sm"
                icon={<ArrowLeft size={14} />}
                onClick={() => navigate('/settings')}
              >
                Kembali ke Pengaturan
              </Button>
            ) : (
              <Button variant="ghost" size="sm" icon={<LogOut size={14} />} onClick={() => setLogoutOpen(true)}>
                Keluar
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 px-5 py-6 lg:px-10 lg:py-9">
          <div className="mx-auto w-full max-w-3xl">
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-muted">
                <span>
                  Langkah {activeIndex + 1} dari {onboardingSteps.length} · {currentStep.label}
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-navy transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <Outlet context={contextValue} />
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        title="Keluar dari setup usaha?"
        description="Draft konfigurasi tersimpan dan dapat dilanjutkan setelah Anda login kembali."
        confirmLabel="Keluar"
        onConfirm={handleLogout}
        onClose={() => setLogoutOpen(false)}
      />
    </div>
  );
}

export function OnboardingLayout() {
  const { user } = useAuth();
  if (!user) return null;
  return <OnboardingLayoutInner user={user} />;
}
