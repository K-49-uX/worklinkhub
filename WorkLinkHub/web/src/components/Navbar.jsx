import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import en from '../content/en.js';
import Button from './Button.jsx';
import Modal from './Modal.jsx';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const confirmLogout = () => {
    logout();
    navigate('/', { replace: true });
  };
  return (
    <header className="site-nav">
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label={en.brand}>
          <span className="brand-mark">W</span>
          <span>{en.brand}</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link to={user?.role === 'resident' ? '/app/browse' : '/#latest'}>{en.nav.browse}</Link>
          <Link className="nav-secondary" to="/how-it-works">How it works</Link>
          <Link className="nav-secondary" to="/about">About</Link>
          <Link className="nav-secondary" to="/team">Team</Link>
          <Link className="nav-secondary" to="/faq">FAQ</Link>
          <Link className="nav-secondary" to="/register-organization">Organizations</Link>
          <Link className="nav-secondary" to="/contact">Contact</Link>
          {user ? (
            <>
              {user.role === 'resident' && (
                <Link to="/app/notifications" className="nav-bell" aria-label="Notifications">
                  <Bell size={18} />
                </Link>
              )}
              <span className="nav-greeting">{en.components.signedInAs}, {user.name.split(' ')[0]}</span>
              <button className="nav-logout" onClick={() => setLogoutOpen(true)}>
                {en.nav.logout}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">{en.nav.login}</Link>
              <Link to="/register" className="button button-primary nav-join">
                {en.nav.join}
              </Link>
            </>
          )}
        </nav>
      </div>
      <Modal open={logoutOpen} onClose={() => setLogoutOpen(false)} title="Log out of WorkLinkHub?">
        <div className="settings-actions">
          <Button variant="secondary" onClick={() => setLogoutOpen(false)}>Cancel</Button>
          <Button onClick={confirmLogout}>Log out</Button>
        </div>
      </Modal>
    </header>
  );
}


