import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Globe, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import OrgLayout from '../../components/OrgLayout.jsx';
import OpportunityCard from '../../components/OpportunityCard.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function OrgPreview() {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/organization/preview')
      .then(({ data }) => { if (active) setPreview(data); })
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load organization preview.'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <OrgLayout>
      <div className="org-page">
        <Link to="/org/profile" className="back-link">Back to organization profile</Link>
        <h1>See how residents see your page</h1>
        <p className="preview-notice">This is a preview. Residents can see your page after your organization is approved and your plan is active.</p>
        {loading ? <p role="status">Loading...</p> : preview ? (
          <article className="org-card">
            <header className="org-header">
              <div className="org-avatar">{preview.organization.name.slice(0, 2).toUpperCase()}</div>
              <div>
                <h2>{preview.organization.name}</h2>
                {preview.organization.status === 'active' && <span className="info-verified">Verified</span>}
                <p className="org-description">{preview.organization.description}</p>
                <div className="org-contact">
                  {preview.organization.contactPhone && <span><Phone size={14} /> {preview.organization.contactPhone}</span>}
                  {preview.organization.contactEmail && <span><Mail size={14} /> {preview.organization.contactEmail}</span>}
                  {preview.organization.website && <span><Globe size={14} /> <a href={preview.organization.website} target="_blank" rel="noreferrer">{preview.organization.website}</a></span>}
                  {preview.organization.linkedin && <span><LinkIcon size={14} /> <a href={preview.organization.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></span>}
                  {preview.organization.address && <span><MapPin size={14} /> {preview.organization.address}</span>}
                </div>
              </div>
              <div className="org-meta"><span className="stat-value">{preview.followerCount}</span><span className="stat-label">Followers</span></div>
            </header>
            <section className="org-opps">
              <h2>Open opportunities</h2>
              <div className="opportunity-grid">
                {preview.opportunities.length
                  ? preview.opportunities.map((opportunity) => <OpportunityCard key={opportunity._id} opportunity={opportunity} />)
                  : <div className="full-span"><EmptyState title="No open opportunities" /></div>}
              </div>
            </section>
          </article>
        ) : null}
      </div>
    </OrgLayout>
  );
}
