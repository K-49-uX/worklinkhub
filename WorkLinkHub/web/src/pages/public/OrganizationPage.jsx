import { useEffect, useState } from 'react';
import { MapPin, Mail, Phone, Users, ChevronRight, Globe, Link as LinkIcon } from 'lucide-react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import OpportunityCard from '../../components/OpportunityCard.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import en from '../../content/en.js';

export default function OrganizationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get(`/organizations/${id}`)
      .then((res) => { if (live) setOrg(res.data); })
      .catch((err) => {
        if (live) {
          toast.error(err.response?.data?.message || 'Organization not found');
          navigate('/app/browse');
        }
      })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [id, navigate]);

  const toggleFollow = async () => {
    try {
      const method = org.isFollowing ? 'delete' : 'post';
      await api[method](`/follows/${org.organization._id}`);
      setOrg({ ...org, isFollowing: !org.isFollowing, followerCount: org.isFollowing ? org.followerCount - 1 : org.followerCount + 1 });
      toast.success(org.isFollowing ? 'Unfollowed' : 'Following organization');
    } catch (e) { toast.error('Could not follow organization'); }
  };

  const initials = org?.organization?.name?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'W';

  if (loading) return <div className="container section"><div className="full-span"><EmptyState title="Loading organization…" /></div></div>;
  if (!org) return null;

  return (
    <>
      <Navbar />
      <main className="container section">
        <Link to="/app/browse" className="back-link"><ChevronRight size={14} /> Back to browse</Link>
        <article className="org-card">
          <div className="org-header">
            <div className="org-avatar">{initials}</div>
            <div>
              <h1>{org.organization.name}</h1>
              <p className="org-description">{org.organization.description}</p>
              <div className="org-contact">
                {org.organization.contactPhone && <span><Phone size={14} /> {org.organization.contactPhone}</span>}
                {org.organization.contactEmail && <span><Mail size={14} /> {org.organization.contactEmail}</span>}
                {org.organization.website && <span><Globe size={14} /> <a href={org.organization.website} target="_blank" rel="noreferrer">{org.organization.website}</a></span>}
                {org.organization.linkedin && <span><LinkIcon size={14} /> <a href={org.organization.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></span>}
                {org.organization.address && <span><MapPin size={14} /> {org.organization.address}</span>}
              </div>
            </div>
            <div className="org-meta">
              <span className="stat-value">{org.followerCount}</span><span className="stat-label">Followers</span>
            </div>
            <Button onClick={toggleFollow} className="follow-btn">
              {org.isFollowing ? 'Following' : 'Follow'}
            </Button>
          </div>
          <div className="org-opps">
            <h2>Open opportunities</h2>
            <div className="opportunity-grid">
              {org.opportunities.length ? org.opportunities.map((opp) => <OpportunityCard key={opp._id} opportunity={opp} />) : <div className="full-span"><EmptyState title="No open opportunities" /></div>}
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
