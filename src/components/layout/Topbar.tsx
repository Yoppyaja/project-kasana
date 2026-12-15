import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getActivities, getNotifications, getProducts, saveNotifications } from '../../services/storage';
import type { AppNotification, SessionUser } from '../../types';
import { initials } from '../../utils/format';

interface TopbarProps {
  onOpenMobile: () => void;
  onLogout: () => void;
}

const breadcrumbMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/business-profile': 'Profil Usaha',
  '/activities': 'Pencatatan Aktivitas',
  '/products': 'Produk & Layanan',
  '/categories': 'Kategori & Atribut',
  '/analytics': 'Analisis Bisnis',
  '/recommendations': 'Rekomendasi AI',
  '/reports': 'Laporan',
  '/settings': 'Pengaturan',
  '/profile': 'Profil Pengguna',
};

const quickPages = [
  { label: 'Dashboard', path: '/dashboard', hint: 'Ringkasan usaha' },
  { label: 'Profil Usaha', path: '/business-profile', hint: 'Informasi usaha' },
  { label: 'Pencatatan Aktivitas', path: '/activities', hint: 'Catatan aktivitas' },
  { label: 'Produk & Layanan', path: '/products', hint: 'Katalog produk' },
  { label: 'Kategori & Atribut', path: '/categories', hint: 'Struktur data' },
  { label: 'Analisis Bisnis', path: '/analytics', hint: 'Grafik & tren' },
  { label: 'Rekomendasi AI', path: '/recommendations', hint: 'Saran tindakan' },
  { label: 'Laporan', path: '/reports', hint: 'Ringkasan laporan' },
  { label: 'Pengaturan', path: '/settings', hint: 'Preferensi aplikasi' },
];

interface SearchResult {
  id: string;
  label: string;
  hint: string;
  path: string;
  kind: 'Halaman' | 'Aktivitas' | 'Produk';
}

export function Topbar({ onOpenMobile, onLogout }: TopbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [openMenu, setOpenMenu] = useState<'notif' | 'user' | 'search' | null>(null);
  const [query, setQuery] = useState('');
  const [notifications, setNotifications] = useState<AppNotification[]>(() => getNotifications());
  const barRef = useRef<HTMLDivElement>(null);

  const label = breadcrumbMap[location.pathname] ?? 'Dashboard';
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setQuery('');
  }, [location.pathname]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const pages: SearchResult[] = quickPages
      .filter((p) => p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q))
      .map((p) => ({ id: `page-${p.path}`, label: p.label, hint: p.hint, path: p.path, kind: 'Halaman' }));
    const activities: SearchResult[] = getActivities()
      .filter((a) => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q))
      .slice(0, 3)
      .map((a) => ({ id: a.id, label: a.title, hint: `Aktivitas · ${a.date}`, path: '/activities', kind: 'Aktivitas' }));
    const products: SearchResult[] = getProducts()
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((p) => ({ id: p.id, label: p.name, hint: 'Produk & Layanan', path: '/products', kind: 'Produk' }));
    return [...pages, ...activities, ...products];
  }, [query]);

  const markRead = (notification: AppNotification) => {
    const next = notifications.map((n) => (n.id === notification.id ? { ...n, read: true } : n));
    setNotifications(next);
    saveNotifications(next);
    if (notification.title.toLowerCase().includes('rekomendasi')) navigate('/recommendations');
    else if (notification.title.toLowerCase().includes('aktivitas')) navigate('/activities');
    else navigate('/analytics');
    setOpenMenu(null);
  };

  const markAllRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(next);
    saveNotifications(next);
  };

  const displayUser: SessionUser | null = user;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div ref={barRef} className="flex h-16 items-center gap-3 px-4 lg:px-8">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg border border-line p-2 text-muted transition hover:bg-canvas hover:text-ink lg:hidden"
          aria-label="Buka menu navigasi"
        >
          <Menu size={18} />
        </button>

        <div className="hidden min-w-0 items-center gap-2 text-xs sm:flex">
          <span className="flex items-center gap-1.5 font-medium text-muted">
            <LayoutDashboard size={14} />
            KASANA
          </span>
          <ChevronRight size={13} className="text-slate-300" />
          <span className="truncate font-semibold text-ink">{label}</span>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <div className="relative hidden md:block">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onFocus={() => setOpenMenu('search')}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpenMenu('search');
              }}
              placeholder="Cari halaman, produk, aktivitas..."
              className="w-64 rounded-xl border border-line bg-canvas/60 py-2 pl-9 pr-3 text-xs text-ink placeholder:text-slate-400 transition-all focus:w-72 focus:border-navy/30 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-navy/10 xl:w-72"
            />
            {openMenu === 'search' && query.trim() && (
              <div className="animate-pop absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-line bg-surface shadow-xl shadow-navy/10">
                {results.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-muted">Tidak ada hasil untuk “{query}”.</p>
                ) : (
                  <ul className="max-h-80 overflow-y-auto py-1.5">
                    {results.map((result) => (
                      <li key={result.id}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate(result.path);
                            setQuery('');
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-canvas"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy">
                            {result.kind === 'Produk' ? (
                              <Package size={15} />
                            ) : result.kind === 'Aktivitas' ? (
                              <ClipboardList size={15} />
                            ) : (
                              <Search size={15} />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-ink">{result.label}</span>
                            <span className="block truncate text-[11px] text-muted">{result.hint}</span>
                          </span>
                          <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted">
                            {result.kind}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'notif' ? null : 'notif')}
              className="relative rounded-xl border border-transparent p-2 text-muted transition hover:border-line hover:bg-canvas hover:text-ink"
              aria-label="Notifikasi"
            >
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                  {unread}
                </span>
              )}
            </button>
            {openMenu === 'notif' && (
              <div className="animate-pop absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-line bg-surface shadow-xl shadow-navy/10">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="text-xs font-bold text-ink">Notifikasi</p>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-[11px] font-semibold text-navy hover:underline"
                  >
                    <Check size={13} /> Tandai semua dibaca
                  </button>
                </div>
                <ul className="max-h-80 overflow-y-auto divide-y divide-line">
                  {notifications.map((notification) => (
                    <li key={notification.id}>
                      <button
                        type="button"
                        onClick={() => markRead(notification)}
                        className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-canvas ${
                          notification.read ? 'opacity-65' : ''
                        }`}
                      >
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            notification.tone === 'success'
                              ? 'bg-emerald-500'
                              : notification.tone === 'warning'
                                ? 'bg-amber-500'
                                : 'bg-sky-500'
                          }`}
                        />
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-ink">{notification.title}</span>
                          <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                            {notification.message}
                          </span>
                          <span className="mt-1 block text-[10px] text-slate-400">{notification.time}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'user' ? null : 'user')}
              className="flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 transition hover:border-line hover:bg-canvas"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                {initials(displayUser?.name ?? 'Pengguna')}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block max-w-[140px] truncate text-xs font-semibold text-ink">
                  {displayUser?.name ?? 'Pengguna'}
                </span>
                <span className="block max-w-[140px] truncate text-[10px] text-muted">
                  {displayUser?.email ?? ''}
                </span>
              </span>
              <ChevronDown size={14} className="hidden text-muted sm:block" />
            </button>
            {openMenu === 'user' && (
              <div className="animate-pop absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-line bg-surface py-1.5 shadow-xl shadow-navy/10">
                <div className="border-b border-line px-4 pb-3 pt-1.5">
                  <p className="truncate text-xs font-bold text-ink">{displayUser?.name}</p>
                  <p className="truncate text-[11px] text-muted">{displayUser?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/profile');
                    setOpenMenu(null);
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-ink transition hover:bg-canvas"
                >
                  <UserRound size={15} className="text-muted" /> Profil Pengguna
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/settings');
                    setOpenMenu(null);
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-ink transition hover:bg-canvas"
                >
                  <Settings size={15} className="text-muted" /> Pengaturan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={15} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
