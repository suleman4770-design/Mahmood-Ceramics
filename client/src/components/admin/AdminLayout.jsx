import React, { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, ExternalLink, Info, LayoutDashboard, LogOut, Menu, Package, RefreshCw, Settings, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const items = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/meetings', label: 'Meetings', icon: CalendarDays },
  { to: '/admin/settings', label: 'Website settings', icon: Settings }
];

export default function AdminLayout({ children, onLogout, notice, onRefresh, brandName = 'Mahmood Ceramics', logoUrl = '' }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const label = brandName || 'Mahmood Ceramics';
  const initial = label.trim().charAt(0).toUpperCase() || 'M';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark">
            {logoUrl ? <img src={logoUrl} alt={`${label} logo`} /> : initial}
          </span>
          <div className="min-w-0 flex-1">
            <strong className="truncate">{label}</strong>
            <small>Studio control</small>
          </div>
          <button
            type="button"
            className="admin-mobile-toggle"
            onClick={() => setMobileMenuOpen(value => !value)}
            aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>

        <div className={`admin-nav-drawer ${mobileMenuOpen ? 'is-open' : ''}`}>
          <div className="admin-sidebar-label">Workspace</div>
          <nav className="admin-side-nav" aria-label="Admin pages">
            {items.map(item => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `admin-side-link ${isActive ? 'active' : ''}`}
                >
                  <span className="admin-side-link-icon"><Icon size={17} strokeWidth={1.5} /></span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="admin-mobile-extras">
            <button type="button" onClick={() => { onRefresh?.(); setMobileMenuOpen(false); }} className="admin-side-link">
              <span className="admin-side-link-icon"><RefreshCw size={16} strokeWidth={1.5} /></span>
              <span>Refresh data</span>
            </button>
            <a href="/" target="_blank" rel="noreferrer" className="admin-side-link">
              <span className="admin-side-link-icon"><ExternalLink size={16} strokeWidth={1.5} /></span>
              <span>Live site</span>
            </a>
            <button type="button" onClick={onLogout} className="admin-side-link text-[#f29b9b]">
              <span className="admin-side-link-icon"><LogOut size={16} strokeWidth={1.5} /></span>
              <span>Sign out</span>
            </button>
          </div>

          <div className="admin-sidebar-bottom">
            <div className="admin-side-tip">
              <Info size={16} strokeWidth={1.5} />
              <p>Changes publish to the storefront after saving.</p>
            </div>
            <button type="button" className="admin-side-back" onClick={() => window.location.assign('/')}>
              <ArrowLeft size={15} strokeWidth={1.5} /> View storefront
            </button>
          </div>
        </div>
      </aside>

      <section className="admin-main-area">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-kicker">Workroom</span>
            <strong>
              {location.pathname.endsWith('/products')
                ? 'Catalogue management'
                : location.pathname.endsWith('/settings')
                ? 'Brand & content'
                : location.pathname.endsWith('/meetings')
                ? 'Meeting requests'
                : 'Overview'}
            </strong>
          </div>
          <div className="admin-topbar-actions">
            <button type="button" onClick={onRefresh} className="admin-topbar-refresh">Refresh data</button>
            <a href="/" target="_blank" rel="noreferrer" className="admin-topbar-preview">
              Live site <ExternalLink size={14} strokeWidth={1.5} />
            </a>
            <button type="button" className="admin-logout" onClick={onLogout}>
              <LogOut size={15} strokeWidth={1.5} /><span>Sign out</span>
            </button>
          </div>
        </header>
        <div className="admin-main-content">
          {notice && <div role="status" className="admin-notice"><Info size={15} strokeWidth={1.5} /><span>{notice}</span></div>}
          {children}
        </div>
      </section>
    </main>
  );
}
