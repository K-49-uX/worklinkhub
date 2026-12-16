import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../../components/Button.jsx';
import Footer from '../../components/Footer.jsx';
import Modal from '../../components/Modal.jsx';
import Navbar from '../../components/Navbar.jsx';

export default function Settings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [dialog, setDialog] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete('/resident/account');
      logout();
      toast.success('Your account has been deleted.');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete your account. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const confirmLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <>
      <Navbar />
      <main className="container section settings-page">
        <h1>Settings</h1>
        <nav className="settings-links" aria-label="Settings">
          <Link to="/app/notifications">Notifications <span>View your alerts</span></Link>
          <Link to="/help">Help <span>FAQs, contact support, privacy, and community rules</span></Link>
        </nav>
        <section className="settings-danger">
          <h2>Account</h2>
          <p>Deleting your account permanently removes your profile, follows, and saved items.</p>
          <div className="settings-actions">
            <Button variant="danger" onClick={() => setDialog('delete')}>Delete account</Button>
            <Button variant="secondary" onClick={() => setDialog('logout')}>Log out</Button>
          </div>
        </section>
      </main>
      <Footer />
      <Modal open={dialog === 'delete'} onClose={() => setDialog(null)} title="Delete your account?">
        <p>Your profile, follows, and saved items will be removed. This cannot be undone.</p>
        <div className="settings-actions">
          <Button variant="secondary" disabled={deleting} onClick={() => setDialog(null)}>Cancel</Button>
          <Button variant="danger" loading={deleting} onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
      <Modal open={dialog === 'logout'} onClose={() => setDialog(null)} title="Log out of WorkLinkHub?">
        <div className="settings-actions">
          <Button variant="secondary" onClick={() => setDialog(null)}>Cancel</Button>
          <Button onClick={confirmLogout}>Log out</Button>
        </div>
      </Modal>
    </>
  );
}
