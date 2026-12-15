import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getSettings, getSidebarCollapsed, saveSidebarCollapsed } from '../services/storage';
import { applyDisplayPreferences } from '../utils/theme';

export function AppLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { pushToast } = useToast();
  const [collapsed, setCollapsed] = useState<boolean>(() => getSidebarCollapsed());
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    applyDisplayPreferences(getSettings());
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      saveSidebarCollapsed(next);
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    pushToast('Anda telah keluar dari KASANA.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={toggleCollapse}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={() => setLogoutOpen(true)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[264px]'
        }`}
      >
        <Topbar onOpenMobile={() => setMobileOpen(true)} onLogout={() => setLogoutOpen(true)} />
        <main className="app-main flex-1 px-4 py-6 lg:px-8 lg:py-7">
          <div className="mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </main>
        <footer className="border-t border-line px-4 py-4 text-center text-[11px] text-muted lg:px-8">
          KASANA © {new Date().getFullYear()} — Kas Usaha dengan Analisa. Mode simulasi frontend, data tersimpan di localStorage.
        </footer>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        title="Keluar dari KASANA?"
        description="Sesi Anda akan diakhiri dan Anda perlu login kembali untuk mengakses dashboard."
        confirmLabel="Logout"
        onConfirm={handleLogout}
        onClose={() => setLogoutOpen(false)}
      />
    </div>
  );
}
