import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Lock,
  Mail,
  Phone,
  Save,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeading } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getBusinessProfile } from '../../services/storage';
import { formatShortDate, initials, isValidEmail, todayISO } from '../../utils/format';

interface ProfileForm {
  name: string;
  email: string;
  phone: string;
}

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { pushToast } = useToast();
  const [savedAt, setSavedAt] = useState('');
  const business = getBusinessProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
    },
  });

  const onSubmit = (values: ProfileForm) => {
    updateProfile({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
    });
    reset(values);
    setSavedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    pushToast('Profil pengguna berhasil diperbarui.', 'success');
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Akun"
        title="Profil Pengguna"
        description="Kelola identitas pengguna yang digunakan untuk login dan pelaporan usaha."
      />

      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <Card padding="lg" className="h-fit">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-navy-light text-lg font-extrabold text-white shadow-lg shadow-navy/20">
              {initials(user?.name ?? 'Pengguna')}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold tracking-tight text-ink">{user?.name ?? 'Pengguna'}</h2>
              <p className="mt-0.5 truncate text-xs text-muted">{user?.email ?? '-'}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="navy">Pemilik Usaha</Badge>
                <Badge tone="success" dot>Akun aktif</Badge>
              </div>
            </div>
          </div>

          <dl className="mt-5 space-y-3.5 border-t border-line pt-5">
            <ProfileMeta icon={<Mail size={14} />} label="Email" value={user?.email ?? '-'} />
            <ProfileMeta icon={<Phone size={14} />} label="Nomor telepon" value={user?.phone ?? '-'} />
            <ProfileMeta icon={<UserRound size={14} />} label="Usaha terdaftar" value={business.name} />
            <ProfileMeta icon={<ShieldCheck size={14} />} label="Tipe akun" value="Lokal (frontend simulasi)" />
          </dl>
        </Card>

        <div className="space-y-5">
          <Card padding="lg">
            <CardHeading
              title="Edit Profil Pengguna"
              description="Perubahan akan diterapkan pada sesi saat ini dan data akun di browser."
            />
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  {savedAt && !isDirty && (
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                      <Check size={13} /> Tersimpan pukul {savedAt} WIB.
                    </p>
                  )}
                </div>
                <Button type="submit" icon={<Save size={15} />}>
                  Simpan Profil
                </Button>
              </div>
            </form>
          </Card>

          <div className="grid gap-5 md:grid-cols-2">
            <Card padding="lg">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
                  <Lock size={16} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">Keamanan akun</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Kata sandi dikelola secara lokal pada simulasi frontend ini. Pengaturan keamanan lanjutan akan
                    tersedia setelah backend terhubung.
                  </p>
                  <p className="mt-3 text-[11px] font-medium text-muted">
                    Sesi aktif di perangkat ini · {formatShortDate(todayISO())}
                  </p>
                </div>
              </div>
            </Card>

            <Card padding="lg" className="flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/[0.06] text-navy">
                  <Settings size={16} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">Preferensi aplikasi</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Atur tampilan, notifikasi, periode analisis awal, dan pengaturan usaha di halaman Pengaturan.
                  </p>
                </div>
              </div>
              <Link to="/settings" className="mt-4">
                <Button variant="outline" size="sm" iconRight={<ArrowRight size={13} />} className="w-full">
                  Buka Pengaturan
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileMeta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-canvas text-muted">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</dt>
        <dd className="mt-0.5 truncate text-xs font-semibold text-ink">{value}</dd>
      </div>
    </div>
  );
}
