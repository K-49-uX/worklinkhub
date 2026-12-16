import { useEffect, useState } from 'react';
import { Users, MapPin, CalendarDays } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import OpportunityCard from '../../components/OpportunityCard.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import en from '../../content/en.js';

export default function Following() {
  const navigate = useNavigate();
  const [follows, setFollows] = useState([]);
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/follows')
      .then((res) => { if (live) setFollows(res.data.data || []); })
      .catch(() => toast.error('Could not load followed organizations'));

    api
      .get('/opportunities/following')
      .then((res) => { if (live) setOpps(res.data.data || []); })
      .catch(() => toast.error('Could not load opportunities'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [navigate]);

  const unfollow = async (orgId) => {
    try {
      await api.delete(`/follows/${orgId}`);
      setFollows(follows.filter((f) => f.organization._id !== orgId));
      toast.success('Unfollowed');
    } catch (e) { toast.error('Could not unfollow'); }
  };

  if (loading) return <div className="container section"><div className="full-span"><EmptyState title="Loading…" /></div></div>;

  return (
    <>
      <Navbar />
      <main className="container section">
        <h2>Following</h2>
        <div className="org-avatars">
          {follows.map((f) => (
            <div key={f.organization._id} className="org-avatar-link" onClick={(e) => { e.stopPropagation(); navigate(`/app/organizations/${f.organization._id}`); }}>
              <div className="org-avatar">{initials(f.organization.name)}</div>
              <span className="org-name-small">{f.organization.name}</span>
              <Button variant="secondary" className="unfollow-btn" onClick={(e) => unfollow(f.organization._id)}>Unfollow</Button>
            </div>
          ))}
          {follows.length === 0 && (
            <div className="full-span">
              <EmptyState
                title="Nothing here yet. Follow organizations to see their opportunities here."
                action={<Link className="button button-primary" to="/app/organizations">Find organizations</Link>}
              />
            </div>
          )}
        </div>
        <div className="opportunity-grid">
          {opps.length ? opps.map((opp) => <OpportunityCard key={opp._id} opportunity={opp} />) : <div className="full-span"><EmptyState title="Nothing here yet. Follow organizations to see their opportunities here." action={<Link className="button button-primary" to="/app/organizations">Find organizations</Link>} /></div>}
        </div>
      </main>
      <Footer />
    </>
  );

  function initials(name) {
    return name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : 'W';
  }
}
