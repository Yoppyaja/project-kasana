import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Sparkles,
  Tags,
  UserRound,
  X,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

const workspaceNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/business-profile', label: 'Profil Usaha', icon: Building2 },
  { to: '/activities', label: 'Pencatatan Aktivitas', icon: ClipboardList },
  { to: '/products', label: 'Produk & Layanan', icon: Package },
  { to: '/categories', label: 'Kategori & Atribut', icon: Tags },
  { to: '/analytics', label: 'Analisis Bisnis', icon: BarChart3 },
  { to: '/recommendations', label: 'Rekomendasi AI', icon: Sparkles },
  { to: '/reports', label: 'Laporan', icon: FileText },
];

const accountNav = [
  { to: '/settings', label: 'Pengaturan', icon: Settings },
  { to: '/profile', label: 'Profil Pengguna', icon: UserRound },
];

function NavGroup({
  title,
  items,
  collapsed,
  onNavigate,
}: {
  title: string;
  items: typeof workspaceNav;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div>
      {!collapsed && (
        <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/30">{title}</p>
      )}
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold tracking-[-0.01em] transition-all duration-200 ${
                  collapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'bg-white/[0.10] text-white shadow-sm ring-1 ring-inset ring-white/10'
                    : 'text-white/55 hover:bg-white/[0.05] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && !collapsed && (
                    <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-sky-300" />
                  )}
                  <Icon size={18} strokeWidth={isActive ? 2.1 : 1.8} className={isActive ? 'text-sky-200' : ''} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}

function SidebarInner({
  collapsed,
  onNavigate,
  onToggleCollapse,
  onLogout,
  onCloseMobile,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  onLogout: () => void;
  onCloseMobile?: () => void;
}) {
  return (
    <>
      <div className="relative z-10 flex items-center justify-between px-6">
        <div className={`flex items-center gap-3 ${collapsed ? 'mx-auto' : ''}`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-base font-extrabold text-navy shadow-lg shadow-black/20">
            K
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[15px] font-extrabold leading-tight tracking-[0.02em] text-white">KASANA</p>
              <p className="truncate text-[10px] font-medium text-white/40">Kas Usaha dengan Analisa</p>
            </div>
          )}
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav className={`mt-7 flex-1 space-y-6 overflow-y-auto px-4 ${collapsed ? 'px-3' : ''}`}>
        <NavGroup title="Ruang Kerja" items={workspaceNav} collapsed={collapsed} onNavigate={onNavigate} />
        <NavGroup title="Akun" items={accountNav} collapsed={collapsed} onNavigate={onNavigate} />
      </nav>

      <div className={`relative z-10 mt-4 space-y-1 border-t border-white/[0.08] px-4 pt-4 ${collapsed ? 'px-3' : ''}`}>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-white/45 transition hover:bg-white/[0.06] hover:text-white ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            {!collapsed && <span>Ciutkan tampilan</span>}
          </button>
        )}
        <button
          type="button"
          onClick={onLogout}
          title="Logout"
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-white/45 transition hover:bg-red-500/15 hover:text-red-200 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut size={17} strokeWidth={1.8} />
          {!collapsed && <span>Logout</span>}
        </button>
        {!collapsed && (
          <p className="flex items-center gap-2 px-3 pt-2 text-[10px] font-medium text-white/25">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
            Mode lokal · Data di browser Anda
          </p>
        )}
      </div>
    </>
  );
}

export function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile, onLogout }: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-navy/50 backdrop-blur-sm lg:hidden" onClick={onCloseMobile} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col overflow-hidden bg-gradient-to-b from-navy via-[#132B4D] to-navy-deep py-5 transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(125,211,252,0.12),transparent_42%)]" />
        <SidebarInner collapsed={false} onNavigate={onCloseMobile} onLogout={onLogout} onCloseMobile={onCloseMobile} />
      </aside>

      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden border-r border-white/[0.06] bg-gradient-to-b from-navy via-[#132B4D] to-navy-deep py-5 shadow-xl shadow-navy/20 transition-all duration-300 lg:flex ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(125,211,252,0.12),transparent_42%)]" />
        <SidebarInner collapsed={collapsed} onToggleCollapse={onToggleCollapse} onLogout={onLogout} />
      </aside>
    </>
  );
}
