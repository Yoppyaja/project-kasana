import { ArrowUpRight, BarChart3, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';

const bars = [42, 56, 48, 68, 62, 80, 92];
const days = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];

export function AuthShowcase() {
  return (
    <div className="relative hidden min-h-full overflow-hidden bg-navy p-10 lg:flex lg:flex-col xl:p-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(600px circle at 85% 10%, rgba(56,189,248,0.22), transparent 55%), radial-gradient(500px circle at 10% 90%, rgba(31,66,107,0.9), transparent 60%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-navy">
          K
        </div>
        <div>
          <p className="text-lg font-extrabold tracking-wide text-white">KASANA</p>
          <p className="text-[11px] font-medium text-white/50">Kas Usaha dengan Analisa</p>
        </div>
      </div>

      <div className="relative z-10 my-auto py-10">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70">
          <Sparkles size={12} className="text-sky-300" />
          Business Intelligence untuk UMKM
        </p>
        <h2 className="max-w-md text-3xl font-bold leading-snug tracking-tight text-white xl:text-4xl">
          Pahami Usaha,
          <br />
          Tentukan Langkah.
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
          Catat aktivitas usaha, pantau performa, temukan peluang, dan ambil keputusan lebih terarah dari satu tempat.
        </p>

        <div className="mt-9 max-w-md">
          <div className="rounded-2xl border border-white/12 bg-white/[0.07] p-5 shadow-2xl shadow-black/20 backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium text-white/50">Ringkasan Performa Usaha</p>
                <p className="mt-1 text-xl font-bold text-white">
                  372 <span className="text-xs font-medium text-white/50">unit terjual</span>
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                <TrendingUp size={12} /> +7,5%
              </span>
            </div>

            <div className="mt-5 flex h-28 items-end gap-2.5">
              {bars.map((value, index) => (
                <div key={days[index]} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-24 w-full items-end justify-center rounded-md bg-white/[0.04]">
                    <div
                      className={`w-full rounded-md ${index === bars.length - 1 ? 'bg-sky-300' : 'bg-white/25'}`}
                      style={{ height: `${value}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-medium text-white/35">{days[index]}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <div className="flex items-center gap-2 text-[11px] text-white/55">
                <BarChart3 size={14} className="text-sky-300" />
                Analisis otomatis dari aktivitas usaha
              </div>
              <ArrowUpRight size={14} className="text-white/40" />
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-300" />
            <p className="text-[11px] leading-relaxed text-white/55">
              Rekomendasi tindakan berdasarkan data usaha Anda — bukan sekadar catatan.
            </p>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-[11px] text-white/35">
        Simulasi frontend · Data disimpan lokal di browser Anda
      </p>
    </div>
  );
}
