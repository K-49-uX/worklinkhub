import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, LogOut, Settings, BriefcaseBusiness, CreditCard, FileText, Sparkles, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import en from '../content/en.js';
import Button from './Button.jsx';
import Modal from './Modal.jsx';

const ITEMS = [
  { to: '/org', label: en.org.dashboard, icon: <BriefcaseBusiness size={16} />, end: true },
  { to: '/org/opportunities', label: en.org.opportunities, icon: <FileText size={16} />, end: true },
  { to: '/org/subscription', label: en.org.subscription, icon: <Sparkles size={16} />, end: true },
  { to: '/org/profile', label: en.org.profile, icon: <Settings size={16} />, end: true },
  { to: '/org/payments', label: en.org.payments, icon: <CreditCard size={16} />, end: true },
];

export default function OrgLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <div className="org-layout">
      <aside className="org-sidebar">
        <div className="org-brand">
          <Link to="/" className="brand-link">
            <span className="brand-mark">W</span>
            <span>{en.brand}</span>
          </Link>
          <button
            type="button"
            className="org-menu-toggle"
            aria-label={menuOpen ? en.components.closeMenu : en.components.openMenu}
            aria-expanded={menuOpen}
            aria-controls="organization-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        <nav id="organization-navigation" className={`org-nav ${menuOpen ? 'is-open' : ''}`} aria-label={en.org.menu}>
          {ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`org-nav-link ${location.pathname === item.to || location.pathname.startsWith(item.to + '/') ? 'active' : ''}`}
              aria-current={location.pathname === item.to || location.pathname.startsWith(item.to + '/') ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="org-footer">
          <span className="org-user">{user?.name}</span>
          <button className="org-logout" onClick={() => setLogoutOpen(true)} title={en.nav.logout}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <div className="org-main">
        <header className="org-header">
          <div className="org-header-actions">
            {user.role === 'resident' && (
              <Link to="/app/notifications" className="nav-bell" aria-label="Notifications">
                <Bell size={18} />
              </Link>
            )}
            <span className="org-greeting">{en.components.signedInAs}, {user?.name.split(' ')[0]}</span>
          </div>
        </header>
        <main className="org-content">{children}</main>
      </div>
      <Modal open={logoutOpen} onClose={() => setLogoutOpen(false)} title="Log out of WorkLinkHub?">
        <div className="settings-actions">
          <Button variant="secondary" onClick={() => setLogoutOpen(false)}>Cancel</Button>
          <Button onClick={() => { logout(); setLogoutOpen(false); }}>Log out</Button>
        </div>
      </Modal>
    </div>
  );
}