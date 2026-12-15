import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { AuthShowcase } from '../../components/shared/AuthShowcase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { isValidEmail } from '../../utils/format';

interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  agree: boolean;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerAccount } = useAuth();
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: { name: '', email: '', phone: '', password: '', confirmPassword: '', agree: false },
  });

  const passwordValue = watch('password');

  const onSubmit = (values: RegisterForm) => {
    setServerError('');
    setSubmitting(true);
    window.setTimeout(() => {
      const result = registerAccount({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      setSubmitting(false);
      if (!result.ok) {
        setServerError(result.error ?? 'Registrasi gagal. Silakan coba lagi.');
        return;
      }
      pushToast('Akun berhasil dibuat. Mari lengkapi profil usaha Anda.', 'success');
      navigate('/onboarding/business-profile', { replace: true });
    }, 550);
  };

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[1.05fr_1fr]">
      <AuthShowcase />

      <div className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-lg font-extrabold text-white">
              K
            </div>
            <div>
              <p className="text-base font-extrabold tracking-wide text-navy">KASANA</p>
              <p className="text-[11px] font-medium text-muted">Kas Usaha dengan Analisa</p>
            </div>
          </div>

          <div className="mb-6">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Buat akun baru</p>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">Mulai kenali usaha Anda</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Daftar untuk mencatat aktivitas, memantau performa, dan mendapatkan rekomendasi pengembangan usaha.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Nama lengkap"
              required
              placeholder="Nama pemilik atau pengelola usaha"
              autoComplete="name"
              icon={<User size={16} />}
              error={errors.name?.message}
              {...register('name', {
                required: 'Nama lengkap wajib diisi.',
                minLength: { value: 3, message: 'Nama lengkap minimal 3 karakter.' },
              })}
            />

            <Input
              label="Email"
              type="email"
              required
              placeholder="nama@usaha.id"
              autoComplete="email"
              icon={<Mail size={16} />}
              error={errors.email?.message}
              {...register('email', {
                required: 'Email wajib diisi.',
                validate: (value) => (isValidEmail(value) ? true : 'Format email tidak valid. Contoh: nama@usaha.id'),
              })}
            />

            <Input
              label="Nomor telepon"
              type="tel"
              required
              placeholder="08xx-xxxx-xxxx"
              autoComplete="tel"
              icon={<Phone size={16} />}
              error={errors.phone?.message}
              {...register('phone', {
                required: 'Nomor telepon wajib diisi.',
                validate: (value) =>
                  /^[0-9+\-\s()]{9,18}$/.test(value.trim()) ? true : 'Nomor telepon minimal 9 digit dan hanya berisi angka.',
              })}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              icon={<Lock size={16} />}
              hint={!errors.password ? 'Gunakan minimal 8 karakter agar akun lebih aman.' : undefined}
              error={errors.password?.message}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-ink"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register('password', {
                required: 'Password wajib diisi.',
                minLength: { value: 8, message: 'Password minimal 8 karakter.' },
              })}
            />

            <Input
              label="Konfirmasi password"
              type={showConfirm ? 'text' : 'password'}
              required
              placeholder="Ulangi password Anda"
              autoComplete="new-password"
              icon={<Lock size={16} />}
              error={errors.confirmPassword?.message}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  className="rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-ink"
                  aria-label={showConfirm ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register('confirmPassword', {
                required: 'Konfirmasi password wajib diisi.',
                validate: (value) => (value === passwordValue ? true : 'Konfirmasi password tidak sama dengan password.'),
              })}
            />

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3 text-xs leading-relaxed text-muted">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-line accent-navy"
                  {...register('agree', {
                    required: 'Anda harus menyetujui ketentuan untuk membuat akun.',
                  })}
                />
                <span>
                  Saya menyetujui <span className="font-semibold text-ink">ketentuan penggunaan</span> dan{' '}
                  <span className="font-semibold text-ink">kebijakan privasi</span> KASANA.
                </span>
              </label>
              {errors.agree && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.agree.message}</p>}
            </div>

            <Button type="submit" size="lg" fullWidth loading={submitting} iconRight={<ArrowRight size={16} />}>
              {submitting ? 'Membuat akun...' : 'Daftar'}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between gap-4">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:underline">
              <ArrowLeft size={14} /> Kembali ke halaman login
            </Link>
          </div>

          <p className="mt-3 text-center text-xs text-muted">
            Sudah punya akun?{' '}
            <Link to="/login" className="font-semibold text-navy hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
