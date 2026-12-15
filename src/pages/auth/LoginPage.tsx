import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react';
import { AuthShowcase } from '../../components/shared/AuthShowcase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DEMO_CREDENTIALS } from '../../data/mockData';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { isOnboardingCompleted } from '../../services/businessConfig';
import { isValidEmail } from '../../utils/format';

interface LoginForm {
  email: string;
  password: string;
  remember: boolean;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const registeredEmail = (location.state as { registered?: string } | null)?.registered;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: { email: registeredEmail ?? '', password: '', remember: true },
  });

  const onSubmit = (values: LoginForm) => {
    setServerError('');
    setSubmitting(true);
    window.setTimeout(() => {
      const result = login(values.email, values.password, values.remember);
      setSubmitting(false);
      if (!result.ok) {
        setServerError(result.error ?? 'Login gagal. Silakan coba lagi.');
        return;
      }
      const completed = result.user ? isOnboardingCompleted(result.user.id) : true;
      pushToast(
        completed ? 'Selamat datang kembali di KASANA!' : 'Selamat datang! Lengkapi profil usaha Anda terlebih dahulu.',
        'success',
      );
      navigate(completed ? '/dashboard' : '/onboarding/business-profile', { replace: true });
    }, 550);
  };

  const fillDemo = () => {
    setValue('email', DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true });
    setServerError('');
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

          <div className="mb-7">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Masuk ke akun</p>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">Selamat datang kembali</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Masuk untuk memantau kondisi usaha dan melanjutkan analisis bisnis Anda.
            </p>
          </div>

          {registeredEmail && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-800">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>
                Akun <strong>{registeredEmail}</strong> berhasil dibuat. Silakan masuk dengan password Anda.
              </span>
            </div>
          )}

          {serverError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
              label="Password"
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Masukkan password Anda"
              autoComplete="current-password"
              icon={<Lock size={16} />}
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

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted">
                <input
                  type="checkbox"
                  className="h-4 w-4 cursor-pointer rounded border-line accent-navy"
                  {...register('remember')}
                />
                Ingat saya
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen((prev) => !prev)}
                className="text-xs font-semibold text-navy transition hover:text-navy-light hover:underline"
              >
                Lupa password?
              </button>
            </div>

            {forgotOpen && (
              <div className="animate-fade-up flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800">
                <KeyRound size={15} className="mt-0.5 shrink-0" />
                <span>
                  Simulasi ini belum terhubung ke email pemulihan. Gunakan akun demo di bawah atau daftar akun baru.
                </span>
              </div>
            )}

            <Button type="submit" size="lg" fullWidth loading={submitting} iconRight={<ArrowRight size={16} />}>
              {submitting ? 'Memeriksa akun...' : 'Login'}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-line" />
            <span className="text-[11px] font-medium text-muted">atau</span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Akun demo</p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs leading-relaxed text-muted">
                <span className="font-mono text-ink">{DEMO_CREDENTIALS.email}</span>
                <span className="mx-1.5 text-slate-300">/</span>
                <span className="font-mono text-ink">{DEMO_CREDENTIALS.password}</span>
              </div>
              <Button variant="soft" size="sm" onClick={fillDemo}>
                Gunakan
              </Button>
            </div>
          </div>

          <p className="mt-7 text-center text-xs text-muted">
            Belum punya akun?{' '}
            <Link to="/register" className="font-semibold text-navy hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
