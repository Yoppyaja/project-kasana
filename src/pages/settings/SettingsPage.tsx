import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import {
  BellRing,
  Building2,
  Check,
  ChevronRight,
  LogOut,
  Mail,
  PackageCheck,
  Palette,
  Phone,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeading } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Input, Select } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { Toggle } from '../../components/ui/Toggle';
import {
  getBusinessCategory,
  getBusinessTypeLabel,
  getScaleMeta,
  getSpecializationLabel,
} from '../../data/businessMaster';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getBusinessConfiguration, saveBusinessConfiguration } from '../../services/businessConfig';
import { getBusinessProfile, getSettings, saveSettings } from '../../services/storage';
import type {
  AppSettings,
  BusinessSettings,
  DisplaySettings,
  EnabledFeatures,
  NotificationSettings,
} from '../../types';
import { applyDisplayPreferences } from '../../utils/theme';
import { formatShortDate, initials, isValidEmail } from '../../utils/format';

type SectionKey = 'account' | 'display' | 'notifications' | 'business' | 'configuration' | 'logout';

const sections: { key: SectionKey; label: string; description: string; icon: typeof UserRound }[] = [
  { key: 'account', label: 'Informasi Akun', description: 'Data akun pengguna', icon: UserRound },
  { key: 'display', label: 'Preferensi Tampilan', description: 'Tema dan kepadatan', icon: Palette },
  { key: 'notifications', label: 'Notifikasi', description: 'Pengingat dan peringatan', icon: BellRing },
  { key: 'business', label: 'Pengaturan Usaha', description: 'Preferensi analisis', icon: Building2 },
  { key: 'configuration', label: 'Konfigurasi Usaha', description: 'Jenis, skala, fitur', icon: SlidersHorizontal },
  { key: 'logout', label: 'Keluar', description: 'Akhiri sesi Anda', icon: LogOut },
];

interface AccountForm {
  name: string;
  email: string;
  phone: string;
}

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { pushToast } = useToast();
  const [active, setActive] = useState<SectionKey>('account');
  const [settings, setSettings] = useState<AppSettings>(() => getSettings());
  const [configuration, setConfiguration] = useState(() => getBusinessConfiguration(user?.id));
  const [savedAccountAt, setSavedAccountAt] = useState('');
  const [logoutOpen, setLogoutOpen] = useState(false);
  const business = getBusinessProfile();

  const configCategory = getBusinessCategory(configuration.businessCategory || business.businessCategoryId);
  const configSpecialization =
    getSpecializationLabel(
      configuration.businessCategory,
      configuration.businessSubCategory,
      configuration.customBusinessType,
    ) ||
    business.businessSpecialization ||
    business.type;
  const configScale = getScaleMeta(configuration.scale || business.scale);
  const configTypeLabel = getBusinessTypeLabel(configuration.businessCategory, configuration.customBusinessType);

  const updateFeature = (key: keyof EnabledFeatures, value: boolean) => {
    const stockManagement = key === 'stockManagement' ? value : configuration.stockManagement;
    const saved = saveBusinessConfiguration({
      ...configuration,
      stockManagement,
      enabledFeatures: {
        ...configuration.enabledFeatures,
        [key]: value,
        stockManagement,
      },
    });
    setConfiguration(saved);
    pushToast('Konfigurasi usaha diperbarui.', 'success');
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<AccountForm>({
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
    },
  });

  const commitSettings = (next: AppSettings) => {
    saveSettings(next);
    setSettings(next);
    applyDisplayPreferences(next);
  };

  const updateDisplay = (patch: Partial<DisplaySettings>) => {
    commitSettings({ ...settings, display: { ...settings.display, ...patch } });
    pushToast('Preferensi tampilan diperbarui.', 'success');
  };

  const updateNotifications = (patch: Partial<NotificationSettings>) => {
    const next = { ...settings, notifications: { ...settings.notifications, ...patch } };
    saveSettings(next);
    setSettings(next);
    pushToast('Preferensi notifikasi disimpan.', 'success');
  };

  const updateBusiness = (patch: Partial<BusinessSettings>) => {
    const next = { ...settings, business: { ...settings.business, ...patch } };
    saveSettings(next);
    setSettings(next);
    pushToast('Pengaturan usaha disimpan.', 'success');
  };

  const submitAccount = (values: AccountForm) => {
    updateProfile({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
    });
    reset(values);
    setSavedAccountAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    pushToast('Informasi akun berhasil diperbarui.', 'success');
  };

  const confirmLogout = () => {
    logout();
    pushToast('Anda telah keluar dari KASANA.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Preferensi"
        title="Pengaturan"
        description="Kelola informasi akun, preferensi tampilan, notifikasi, dan pengaturan usaha Anda."
      />

      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <nav className="flex h-fit flex-col gap-1 rounded-2xl border border-line/80 bg-surface p-2 shadow-[0_10px_28px_-18px_rgba(16,24,40,0.16)] lg:sticky lg:top-24">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = active === section.key;
            return (
              <button
                key={section.key}
                type="button"
                onClick={() => setActive(section.key)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                  isActive ? 'bg-navy text-white shadow-sm shadow-navy/20' : 'text-muted hover:bg-canvas hover:text-ink'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isActive ? 'bg-white/10 text-white' : 'bg-navy/[0.05] text-navy'
                  }`}
                >
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold">{section.label}</span>
                  <span className={`block text-[10px] ${isActive ? 'text-white/55' : 'text-muted'}`}>
                    {section.description}
                  </span>
                </span>
                <ChevronRight size={14} className={isActive ? 'text-white/50' : 'text-slate-300'} />
              </button>
            );
          })}
        </nav>

        <div className="min-w-0">
          {active === 'account' && (
            <Card padding="lg" className="animate-fade-up">
              <div className="mb-5 flex items-center gap-4 border-b border-line pb-5">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-base font-extrabold text-white">
                  {initials(user?.name ?? 'Pengguna')}
                </span>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-ink">{user?.name ?? 'Pengguna'}</h2>
                  <p className="text-xs text-muted">{user?.email ?? '-'}</p>
                  <p className="mt-1 text-[11px] text-muted">Akun tersimpan lokal di browser ini.</p>
                </div>
              </div>

              <CardHeading
                title="Informasi Akun"
                description="Perbarui data dasar akun yang digunakan untuk masuk dan identitas laporan."
              />

              <form onSubmit={handleSubmit(submitAccount)} className="space-y-4" noValidate>
                <Input
                  label="Nama lengkap"
                  required
                  icon={<UserRound size={15} />}
                  error={errors.name?.message}
                  {...register('name', {
                    required: 'Nama lengkap wajib diisi.',
                    minLength: { value: 3, message: 'Nama lengkap minimal 3 karakter.' },
                  })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Email"
                    type="email"
                    required
                    icon={<Mail size={15} />}
                    error={errors.email?.message}
                    {...register('email', {
                      required: 'Email wajib diisi.',
                      validate: (value) => (isValidEmail(value) ? true : 'Format email tidak valid.'),
                    })}
                  />
                  <Input
                    label="Nomor telepon"
                    required
                    icon={<Phone size={15} />}
                    error={errors.phone?.message}
                    {...register('phone', {
                      required: 'Nomor telepon wajib diisi.',
                      validate: (value) =>
                        /^[0-9+\-\s()]{9,18}$/.test(value.trim()) ? true : 'Nomor telepon minimal 9 digit.',
                    })}
                  />
                </div>

                {savedAccountAt && !isDirty && (
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                    <Check size={13} /> Tersimpan pukul {savedAccountAt} WIB.
                  </p>
                )}

                <div className="flex justify-end">
                  <Button type="submit" icon={<Save size={15} />}>
                    Simpan Informasi Akun
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {active === 'display' && (
            <Card padding="lg" className="animate-fade-up">
              <CardHeading
                title="Preferensi Tampilan"
                description="Atur kenyamanan tampilan sesuai cara Anda bekerja."
              />

              <div className="divide-y divide-line">
                <SettingRow
                  title="Mode padat"
                  description="Rapatkan jarak antar bagian agar lebih banyak data terlihat dalam satu layar."
                >
                  <Toggle
                    checked={settings.display.compactMode}
                    onChange={(value) => updateDisplay({ compactMode: value })}
                    label="Mode padat"
                  />
                </SettingRow>
                <SettingRow
                  title="Tips kontekstual"
                  description="Tampilkan saran singkat di dashboard untuk membantu membaca kondisi usaha."
                >
                  <Toggle
                    checked={settings.display.showHints}
                    onChange={(value) => updateDisplay({ showHints: value })}
                    label="Tips kontekstual"
                  />
                </SettingRow>

                <div className="pt-4">
                  <p className="text-sm font-semibold text-ink">Warna aksen</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    Warna aksen memengaruhi tombol utama, sidebar, dan elemen grafis.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {[
                      { key: 'navy' as const, title: 'Navy Klasik', hint: 'Palet utama KASANA', swatch: '#142D50' },
                      { key: 'slate' as const, title: 'Slate Tenang', hint: 'Nada lebih netral', swatch: '#26364D' },
                    ].map((option) => {
                      const selected = settings.display.accent === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => updateDisplay({ accent: option.key })}
                          className={`flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-all ${
                            selected
                              ? 'border-navy/40 bg-navy/[0.04]'
                              : 'border-line bg-surface hover:border-slate-300'
                          }`}
                        >
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                            style={{ background: option.swatch }}
                          >
                            {selected && <Check size={16} className="text-white" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-bold text-ink">{option.title}</span>
                            <span className="block text-[11px] text-muted">{option.hint}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {active === 'notifications' && (
            <Card padding="lg" className="animate-fade-up">
              <CardHeading
                title="Pengaturan Notifikasi"
                description="Pilih pemberitahuan yang ingin Anda terima di aplikasi."
              />
              <div className="divide-y divide-line">
                <SettingRow
                  title="Ringkasan email berkala"
                  description="Kirim ringkasan performa usaha ke email terdaftar setiap akhir minggu (simulasi)."
                >
                  <Toggle
                    checked={settings.notifications.emailDigest}
                    onChange={(value) => updateNotifications({ emailDigest: value })}
                    label="Ringkasan email berkala"
                  />
                </SettingRow>
                <SettingRow
                  title="Peringatan performa menurun"
                  description="Tampilkan notifikasi ketika indikator utama turun dibanding periode sebelumnya."
                >
                  <Toggle
                    checked={settings.notifications.lowPerformanceAlert}
                    onChange={(value) => updateNotifications({ lowPerformanceAlert: value })}
                    label="Peringatan performa menurun"
                  />
                </SettingRow>
                <SettingRow
                  title="Rekomendasi baru"
                  description="Beri tahu saat ada rekomendasi tindakan baru yang berprioritas tinggi."
                >
                  <Toggle
                    checked={settings.notifications.recommendationAlert}
                    onChange={(value) => updateNotifications({ recommendationAlert: value })}
                    label="Rekomendasi baru"
                  />
                </SettingRow>
                <SettingRow
                  title="Pengingat pencatatan mingguan"
                  description="Ingatkan untuk mencatat aktivitas usaha di akhir pekan."
                >
                  <Toggle
                    checked={settings.notifications.weeklyReminder}
                    onChange={(value) => updateNotifications({ weeklyReminder: value })}
                    label="Pengingat pencatatan mingguan"
                  />
                </SettingRow>
              </div>
              <p className="mt-5 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-sky-800">
                <ShieldCheck size={14} className="mt-0.5 shrink-0" />
                Semua notifikasi pada tahap frontend ini disimulasikan secara lokal dan tidak dikirim ke email sungguhan.
              </p>
            </Card>
          )}

          {active === 'business' && (
            <Card padding="lg" className="animate-fade-up">
              <CardHeading
                title="Pengaturan Usaha"
                description="Preferensi yang memengaruhi tampilan analisis dan kategori usaha."
              />

              <div className="space-y-5">
                <Select
                  label="Periode awal analisis"
                  value={settings.business.defaultPeriod}
                  onChange={(event) =>
                    updateBusiness({ defaultPeriod: event.target.value as BusinessSettings['defaultPeriod'] })
                  }
                >
                  <option value="mingguan">Mingguan</option>
                  <option value="bulanan">Bulanan</option>
                  <option value="tahunan">Tahunan</option>
                </Select>
                <p className="-mt-3 text-[11px] leading-relaxed text-muted">
                  Digunakan sebagai pilihan awal grafik performa di Dashboard dan Analisis Bisnis.
                </p>

                <SettingRow
                  title="Tampilkan kategori arsip"
                  description="Tampilkan kategori yang diarsipkan pada halaman Kategori & Atribut."
                >
                  <Toggle
                    checked={settings.business.showArchivedCategories}
                    onChange={(value) => updateBusiness({ showArchivedCategories: value })}
                    label="Tampilkan kategori arsip"
                  />
                </SettingRow>

                <div className="rounded-xl border border-line bg-canvas/50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Profil usaha aktif</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-ink">{business.name}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {business.type} · {business.scale === 'kecil' ? 'Skala kecil' : 'Skala besar'} · Berdiri {business.foundedYear}
                      </p>
                    </div>
                    <Link to="/business-profile">
                      <Button variant="outline" size="sm" icon={<Building2 size={14} />}>
                        Ubah Profil Usaha
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {active === 'configuration' && (
            <Card padding="lg" className="animate-fade-up">
              <div className="mb-5 flex flex-col justify-between gap-3 border-b border-line pb-5 sm:flex-row sm:items-start">
                <CardHeading
                  title="Konfigurasi Usaha"
                  description="Konfigurasi ini menentukan template kategori, tampilan dashboard, dan fitur analisis usaha Anda."
                />
                <Button
                  icon={<SlidersHorizontal size={15} />}
                  onClick={() => navigate('/onboarding/business-scale?mode=edit')}
                >
                  Ubah Konfigurasi Usaha
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-canvas/50 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Jenis usaha</p>
                  <p className="mt-1 text-[13px] font-bold text-ink">
                    {configCategory?.name ?? 'Lainnya'} · {configSpecialization}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">{configTypeLabel}</p>
                </div>
                <div className="rounded-xl border border-line bg-canvas/50 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Skala usaha</p>
                  <p className="mt-1 text-[13px] font-bold text-ink">{configScale.label}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{configScale.complexityLabel}</p>
                </div>
                <div className="rounded-xl border border-line bg-canvas/50 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Pengelolaan stok</p>
                  <div className="mt-1.5">
                    <Badge tone={configuration.stockManagement ? 'success' : 'neutral'} dot>
                      {configuration.stockManagement ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted">
                    Terakhir diperbarui {formatShortDate(configuration.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="mt-5 divide-y divide-line">
                <SettingRow
                  title="Pengelolaan stok (Stock Management)"
                  description="Aktifkan bila ingin menyiapkan pencatatan ketersediaan produk. Bersifat opsional dan tidak diwajibkan untuk semua jenis UMKM."
                >
                  <Toggle
                    checked={configuration.stockManagement}
                    onChange={(value) => updateFeature('stockManagement', value)}
                    label="Pengelolaan stok"
                  />
                </SettingRow>
                <SettingRow
                  title="Analisis lanjutan"
                  description="Tampilkan perbandingan periode dan indikator tambahan di halaman Analisis Bisnis."
                >
                  <Toggle
                    checked={configuration.enabledFeatures.advancedAnalysis}
                    onChange={(value) => updateFeature('advancedAnalysis', value)}
                    label="Analisis lanjutan"
                  />
                </SettingRow>
                <SettingRow
                  title="Business insights"
                  description="Tampilkan ringkasan kondisi, hal yang perlu diperhatikan, dan peluang peningkatan di Dashboard serta Analisis Bisnis."
                >
                  <Toggle
                    checked={configuration.enabledFeatures.businessInsights}
                    onChange={(value) => updateFeature('businessInsights', value)}
                    label="Business insights"
                  />
                </SettingRow>
              </div>

              <div className="mt-5 flex flex-col gap-3 rounded-xl border border-line bg-canvas/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold text-ink">Ingin mengubah jenis usaha atau skala?</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    Jalankan wizard konfigurasi kembali untuk memilih kategori, spesialisasi, skala, dan template
                    pencatatan. Data usaha yang sudah ada tetap dipertahankan.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Sparkles size={14} />}
                  onClick={() => navigate('/onboarding/business-scale?mode=edit')}
                  className="shrink-0"
                >
                  Ubah Konfigurasi
                </Button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <PackageCheck size={13} className="text-navy" />
                  Fitur bersifat opsional dan dapat diubah kapan saja.
                </span>
                <Link to="/categories" className="font-semibold text-navy hover:underline">
                  Kelola Kategori & Atribut
                </Link>
              </div>
            </Card>
          )}

          {active === 'logout' && (
            <Card padding="lg" className="animate-fade-up border-red-200/70">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <LogOut size={19} />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">Keluar dari akun</h2>
                  <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted">
                    Anda akan keluar dari sesi KASANA di perangkat ini. Data usaha tetap tersimpan di browser dan dapat
                    diakses kembali setelah login.
                  </p>
                  <Button variant="danger" icon={<LogOut size={15} />} className="mt-5" onClick={() => setLogoutOpen(true)}>
                    Logout
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        title="Keluar dari KASANA?"
        description="Sesi Anda akan diakhiri dan Anda perlu login kembali untuk mengakses dashboard."
        confirmLabel="Logout"
        onConfirm={confirmLogout}
        onClose={() => setLogoutOpen(false)}
      />
    </div>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0">
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-muted">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
