import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import '@/styles/layout.css';

export function AppShell() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { hasChanges, pendingNavigation, tryNavigate, confirmLeave, cancelLeave } = useUnsavedGuard();

  const navItems = [
    { path: '/', label: t('nav.home'), icon: <HomeIcon /> },
    { path: '/products', label: t('nav.products'), icon: <PackageIcon /> },
    { path: '/suppliers', label: t('nav.suppliers'), icon: <TruckIcon /> },
  ];

  const handleNav = (path: string) => tryNavigate(path, navigate);

  return (
    <div className="app-shell">
      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src="/falcon-logo.png" alt="Logo" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
          <div>
            <div className="sidebar-logo-text" style={{ color: 'var(--c-warning)' }}>SPM</div>
            <div className="sidebar-logo-sub">Falcon System</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`nav-item${location.pathname === item.path ? ' active' : ''}`}
              onClick={() => handleNav(item.path)}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          v1.0.0 · SPM
        </div>
      </aside>

      {/* ── Main area ────────────────────────────────────────────────────── */}
      <div className="main-area">
        <header className="page-header">
          <span className="page-header-title">
            {navItems.find((n) => n.path === location.pathname)?.label ?? ''}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {hasChanges && (
              <span className="badge badge-red" style={{ animation: 'pulse 2s infinite' }}>
                Unsaved
              </span>
            )}
          </div>
        </header>

        <main className="page-content" style={{ padding: 0, overflow: 'hidden', height: '100%' }}>
          <Outlet />
        </main>
      </div>

      {/* ── Unsaved changes guard dialog ─────────────────────────────────── */}
      {pendingNavigation && (
        <ConfirmDialog
          title={t('unsavedChanges.title')}
          message={t('unsavedChanges.message')}
          confirmLabel={t('unsavedChanges.leave')}
          cancelLabel={t('unsavedChanges.stay')}
          danger
          onConfirm={() => confirmLeave(navigate)}
          onCancel={cancelLeave}
        />
      )}
    </div>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────────
const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);
const PackageIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
const TruckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="1" y="3" width="15" height="13" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);
