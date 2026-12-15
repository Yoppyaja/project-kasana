import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Building2,
  CalendarRange,
  Check,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Save,
  Scale,
  Store,
  UserRound,
  X,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeading } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { PageLoading } from '../../components/ui/States';
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading';
import { useToast } from '../../hooks/useToast';
import {
  businessScales,
  getScaleMeta,
  getSpecializationLabel,
} from '../../data/businessMaster';
import { getBusinessConfiguration, saveBusinessConfiguration } from '../../services/businessConfig';
import { getBusinessProfile, saveBusinessProfile } from '../../services/storage';
import type { BusinessProfile, BusinessScale } from '../../types';
import { initials } from '../../utils/format';

interface ProfileForm {
  name: string;
  description: string;
  location: string;
  scale: BusinessScale;
  foundedYear: number;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
}

const toForm = (profile: BusinessProfile): ProfileForm => ({
  name: profile.name,
  description: profile.description,
  location: profile.location,
  scale: profile.scale,
  foundedYear: profile.foundedYear,
  ownerName: profile.owner.name,
  ownerEmail: profile.owner.email,
  ownerPhone: profile.owner.phone,
});

export function BusinessProfilePage() {
  const loading = useSimulatedLoading();
  const { pushToast } = useToast();
  const [profile, setProfile] = useState<BusinessProfile>(() => getBusinessProfile());
  const [editing, setEditing] = useState(false);
  const [savedAt, setSavedAt] = useState('');

  const configuration = getBusinessConfiguration();
  const specialization =
    profile.businessSpecialization ||
    getSpecializationLabel(
      configuration.businessCategory || profile.businessCategoryId,
      configuration.businessSubCategory || profile.businessSubCategory,
      configuration.customBusinessType || profile.customBusinessType,
    );
  const displayedType =
    specialization && specialization.toLowerCase() !== profile.type.toLowerCase()
      ? `${profile.type} · ${specialization}`
      : profile.type;
  const scaleMeta = getScaleMeta(profile.scale || configuration.scale);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileForm>({ defaultValues: toForm(profile) });

  const currentYear = new Date().getFullYear();

  const summary = useMemo(
    () => [
      { label: 'Jenis usaha', value: displayedType, icon: Store },
      { label: 'Skala usaha', value: `${scaleMeta.label} — ${scaleMeta.complexityLabel}`, icon: Scale },
      { label: 'Tahun berdiri', value: `${profile.foundedYear}`, icon: CalendarRange },
      { label: 'Lokasi', value: profile.location, icon: MapPin },
    ],
    [displayedType, profile.foundedYear, profile.location, scaleMeta],
  );

  if (loading) return <PageLoading />;

  const startEdit = () => {
    reset(toForm(profile));
    setEditing(true);
    setSavedAt('');
  };

  const cancelEdit = () => {
    reset(toForm(profile));
    setEditing(false);
  };

  const onSubmit = (values: ProfileForm) => {
    const next: BusinessProfile = {
      ...profile,
      name: values.name.trim(),
      description: values.description.trim(),
      location: values.location.trim(),
      scale: values.scale,
      foundedYear: Number(values.foundedYear),
      owner: {
        name: values.ownerName.trim(),
        email: values.ownerEmail.trim(),
        phone: values.ownerPhone.trim(),
      },
    };
    saveBusinessProfile(next);
    if (values.scale !== (configuration.scale || profile.scale)) {
      saveBusinessConfiguration({ ...configuration, scale: values.scale });
    }
    setProfile(next);
    setEditing(false);
    setSavedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    pushToast('Profil usaha berhasil disimpan.', 'success');
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Identitas Usaha"
        title="Profil Usaha"
        description="Informasi dasar usaha yang menjadi konteks pencatatan aktivitas, analisis, dan rekomendasi."
        actions={
          editing ? (
            <>
              <Button variant="outline" icon={<X size={15} />} onClick={cancelEdit}>
                Batal
              </Button>
              <Button icon={<Save size={15} />} onClick={handleSubmit(onSubmit)}>
                Simpan Perubahan
              </Button>
            </>
          ) : (
            <Button icon={<Edit3 size={15} />} onClick={startEdit}>
              Edit Profil
            </Button>
          )
        }
      />

      {savedAt && !editing && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <Check size={15} /> Perubahan terakhir disimpan pukul {savedAt} WIB.
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <Card padding="lg" className="h-fit">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-lg font-bold text-white">
              {initials(profile.name)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-ink">{profile.name}</h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <Badge tone="navy">{displayedType}</Badge>
                <Badge tone="neutral">Skala {scaleMeta.label.toLowerCase()}</Badge>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">{profile.description}</p>

          <dl className="mt-5 space-y-3.5 border-t border-line pt-5">
            {summary.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-canvas text-muted">
                    <Icon size={14} />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">{item.label}</dt>
                    <dd className="mt-0.5 text-xs font-semibold leading-relaxed text-ink">{item.value}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </Card>

        {editing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Card padding="lg">
              <CardHeading
                title="Informasi Usaha"
                description="Nama, deskripsi, lokasi, dan skala usaha Anda."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nama usaha"
                  required
                  placeholder="Contoh: Dapur Nusantara"
                  error={errors.name?.message}
                  {...register('name', { required: 'Nama usaha wajib diisi.' })}
                />
                <Input
                  label="Jenis usaha"
                  value={displayedType}
                  disabled
                  hint="Ubah jenis usaha melalui Pengaturan → Konfigurasi Usaha."
                  icon={<Store size={15} />}
                />
              </div>

              <div className="mt-4">
                <Textarea
                  label="Deskripsi usaha"
                  required
                  rows={4}
                  placeholder="Jelaskan produk/layanan utama dan keunggulan usaha Anda."
                  error={errors.description?.message}
                  {...register('description', {
                    required: 'Deskripsi usaha wajib diisi.',
                    minLength: { value: 20, message: 'Deskripsi minimal 20 karakter agar cukup informatif.' },
                  })}
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Input
                  label="Lokasi"
                  required
                  placeholder="Kota / alamat usaha"
                  icon={<MapPin size={15} />}
                  error={errors.location?.message}
                  {...register('location', { required: 'Lokasi usaha wajib diisi.' })}
                />
                <Input
                  label="Tahun berdiri"
                  type="number"
                  required
                  min={1900}
                  max={currentYear}
                  error={errors.foundedYear?.message}
                  {...register('foundedYear', {
                    required: 'Tahun berdiri wajib diisi.',
                    min: { value: 1900, message: 'Tahun berdiri tidak valid.' },
                    max: { value: currentYear, message: `Tahun berdiri maksimal ${currentYear}.` },
                    valueAsNumber: true,
                  })}
                />
                <Select
                  label="Skala usaha"
                  required
                  error={errors.scale?.message}
                  {...register('scale', { required: 'Skala usaha wajib dipilih.' })}
                >
                  {businessScales.map((scale) => (
                    <option key={scale.id} value={scale.id}>
                      {scale.label} — {scale.complexityLabel}
                    </option>
                  ))}
                </Select>
              </div>
            </Card>

            <Card padding="lg">
              <CardHeading title="Informasi Pemilik" description="Kontak pemilik atau penanggung jawab usaha." />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nama pemilik"
                  required
                  icon={<UserRound size={15} />}
                  error={errors.ownerName?.message}
                  {...register('ownerName', { required: 'Nama pemilik wajib diisi.' })}
                />
                <Input
                  label="Email pemilik"
                  type="email"
                  required
                  icon={<Mail size={15} />}
                  error={errors.ownerEmail?.message}
                  {...register('ownerEmail', {
                    required: 'Email pemilik wajib diisi.',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' },
                  })}
                />
                <Input
                  label="Nomor telepon pemilik"
                  required
                  icon={<Phone size={15} />}
                  error={errors.ownerPhone?.message}
                  {...register('ownerPhone', { required: 'Nomor telepon pemilik wajib diisi.' })}
                />
              </div>
            </Card>
          </form>
        ) : (
          <div className="space-y-5">
            <Card padding="lg">
              <CardHeading
                title="Tentang Usaha"
                description="Ringkasan informasi yang digunakan KASANA untuk memahami konteks bisnis Anda."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoRow icon={<Building2 size={15} />} label="Nama usaha" value={profile.name} />
                <InfoRow icon={<Store size={15} />} label="Jenis usaha" value={displayedType} />
                <InfoRow
                  icon={<Scale size={15} />}
                  label="Skala usaha"
                  value={`${scaleMeta.label} — ${scaleMeta.complexityLabel}`}
                />
                <InfoRow icon={<CalendarRange size={15} />} label="Tahun berdiri" value={`${profile.foundedYear}`} />
                <InfoRow
                  icon={<MapPin size={15} />}
                  label="Lokasi"
                  value={profile.location}
                  className="sm:col-span-2"
                />
              </div>
              <div className="mt-5 border-t border-line pt-5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Deskripsi usaha</p>
                <p className="mt-2 text-sm leading-relaxed text-ink">{profile.description}</p>
              </div>
            </Card>

            <Card padding="lg">
              <CardHeading title="Pemilik Usaha" description="Informasi kontak penanggung jawab usaha." />
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoRow icon={<UserRound size={15} />} label="Nama pemilik" value={profile.owner.name} />
                <InfoRow icon={<Mail size={15} />} label="Email" value={profile.owner.email} />
                <InfoRow icon={<Phone size={15} />} label="Nomor telepon" value={profile.owner.phone} />
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({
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
      <p className="mt-1.5 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}
