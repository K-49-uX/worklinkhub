import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { Link } from 'react-router-dom';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import en from '../../content/en.js';

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    Promise.all([
      api.get('/notifications'),
      api.get('/notifications/unread-count'),
      api.get('/announcements'),
    ])
      .then(([notificationRes, countRes, announcementRes]) => {
        if (!live) return;
        setNotifications(notificationRes.data.data || []);
        setUnreadCount(countRes.data.count || 0);
        setAnnouncements(announcementRes.data.data || []);
      })
      .catch(() => toast.error('Could not load alerts'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [navigate]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map((n) => (n._id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (e) { toast.error('Could not mark as read'); }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (e) { toast.error('Could not mark all as read'); }
  };

  const openOpportunity = (oppId) => {
    navigate(`/app/opportunities/${oppId}`);
  };

  const handleNotificationClick = (n) => {
    if (n.opportunity && n.opportunity._id) {
      openOpportunity(n.opportunity._id);
    }
    if (!n.announcement) markRead(n._id);
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="full-span"><EmptyState title="Loading…" /></div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="container section">
        <div className="notif-header">
          <h2>Notifications</h2>
          {unreadCount > 0 && <Button onClick={markAllRead} className="mark-all">Mark all read</Button>}
        </div>
        {announcements.length > 0 && (
          <section className="announcement-list" aria-label="Announcements">
            {announcements.map((announcement) => (
              <article key={announcement._id} className="announcement-item">
                <span className="eyebrow">Announcement</span>
                <h3>{announcement.title}</h3>
                <p>{announcement.message}</p>
              </article>
            ))}
          </section>
        )}
        {notifications.length ? (
          <div className="notif-list">
            {notifications.map((n) => (
              <div key={n._id} className={`notif-item ${!n.read ? 'unread' : ''}`} onClick={() => handleNotificationClick(n)}>
                <span className="notif-dot" aria-hidden={String(n.read)} />
                <div className="notif-content">
                  <p className="notif-message">{n.message}</p>
                  {n.opportunity && n.opportunity._id && (
                    <span className="notif-opportunity"><ChevronRight size={12} /> Tap to open opportunity</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <div className="full-span">
            <EmptyState title="No alerts yet. Follow organizations to get notified." action={<Link className="button button-primary" to="/app/organizations">Find organizations</Link>} />
          </div>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
