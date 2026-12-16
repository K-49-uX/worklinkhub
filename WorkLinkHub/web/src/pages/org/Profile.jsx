import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import OrgLayout from '../../components/OrgLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import en from '../../content/en.js';

const normalizeUrl = value => {
  const trimmed = value.trim();
  if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export default function OrgProfile() {
  const navigate = useNavigate();
  const [org, setOrg] = useState({ name: '', description: '', contactPhone: '', contactEmail: '', website: '', linkedin: '', emergencyContact: '', address: '', status: '', plan: null, subscriptionExpiry: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/organization/me')
      .then((res) => {
        const o = res.data;
        if (live) setOrg({ name: o.name || '', description: o.description || '', contactPhone: o.contactPhone || '', contactEmail: o.contactEmail || '', website: o.website || '', linkedin: o.linkedin || '', emergencyContact: o.emergencyContact || '', address: o.address || '', status: o.status || '', plan: o.plan || null, subscriptionExpiry: o.subscriptionExpiry || '' });
      })
      .catch(() => toast.error('Could not load organization profile'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/organization/me', { name: org.name, description: org.description, contactPhone: org.contactPhone, contactEmail: org.contactEmail, website: normalizeUrl(org.website), linkedin: normalizeUrl(org.linkedin), emergencyContact: org.emergencyContact, address: org.address });
      toast.success(en.org.profileSaved);
    } catch (err) {
      toast.error(err.response?.data?.message || en.org.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container section"><div className="full-span">Loading…</div></div>;

  return (
    <OrgLayout>
      <div className="org-page">
        <h1>{en.org.profile}</h1>
        <div className="org-preview-action">
          <Link className="button button-secondary" to="/org/preview">See how residents see your page</Link>
        </div>
        <div className="org-info-card">
          <div className="org-info-row">
            <span className="info-label">{en.org.status}</span>
            <span className={`badge badge-${org.status}`}>{en.statuses[org.status] || org.status}</span>
          </div>
          {org.plan && (
            <div className="org-info-row">
              <span className="info-label">{en.org.plan}</span>
              <span>{org.plan.name}</span>
            </div>
          )}
          {org.subscriptionExpiry && (
            <div className="org-info-row">
              <span className="info-label">{en.org.subscriptionExpiry}</span>
              <span>{new Date(org.subscriptionExpiry).toLocaleDateString()}</span>
            </div>
          )}
        </div>
        <form className="org-form" onSubmit={submit}>
          <Input label={en.org.orgName} name="name" value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} required />
          <Input label={en.org.description} name="description" as="textarea" rows={3} value={org.description} onChange={(e) => setOrg({ ...org, description: e.target.value })} />
          <div className="form-divider"><span>{en.org.organizationContactHeading}</span></div>
          <div className="form-grid">
            <Input label={en.org.contactPhone} name="contactPhone" type="tel" value={org.contactPhone} onChange={(e) => setOrg({ ...org, contactPhone: e.target.value })} />
            <Input label={en.org.organizationEmail} name="contactEmail" type="email" value={org.contactEmail} onChange={(e) => setOrg({ ...org, contactEmail: e.target.value })} />
          </div>
          <div className="form-grid">
            <Input label={en.org.website} name="website" type="url" placeholder="example.org" value={org.website} onChange={(e) => setOrg({ ...org, website: e.target.value })} />
            <Input label={en.org.linkedin} name="linkedin" type="url" placeholder="linkedin.com/company/example" value={org.linkedin} onChange={(e) => setOrg({ ...org, linkedin: e.target.value })} />
          </div>
          <Input label={en.org.emergencyContact} name="emergencyContact" placeholder="Name and phone number" value={org.emergencyContact} onChange={(e) => setOrg({ ...org, emergencyContact: e.target.value })} />
          <Input label={en.org.address} name="address" value={org.address} onChange={(e) => setOrg({ ...org, address: e.target.value })} />
          <Button type="submit" loading={saving} className="save-btn">{en.org.saveChanges}</Button>
        </form>
      </div>
    </OrgLayout>
  );
}
