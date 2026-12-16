import { useEffect, useState } from 'react';
import { BriefcaseBusiness, Users, HeartHandshake, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import OrgLayout from '../../components/OrgLayout.jsx';
import StatCard from '../../components/StatCard.jsx';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import OpportunityCard from '../../components/OpportunityCard.jsx';
import en from '../../content/en.js';

export default function OrgDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/organization/stats')
      .then((res) => { if (live) setStats(res.data); })
      .catch(() => toast.error('Could not load organization stats'));

    api
      .get('/organization/me')
      .then((res) => { if (live) setOrganization(res.data); })
      .catch(() => toast.error('Could not load organization status'));

    api
      .get('/organization/opportunities', { params: { page: 1, limit: 6 } })
      .then((res) => { if (live) setOpps(res.data.data || []); })
      .catch(() => toast.error('Could not load opportunities'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [navigate]);

  const metrics = [
    { label: en.org.followers, value: stats?.followers ?? '—', icon: Users },
    { label: en.org.activePosts, value: stats?.activePosts ?? '—', icon: BriefcaseBusiness },
    { label: en.org.totalInterests, value: stats?.totalInterests ?? '—', icon: HeartHandshake },
    { label: en.org.subscriptionDays, value: stats?.daysLeft ?? '—', icon: Clock },
  ];
  const expiry = organization?.subscriptionExpiry ? new Date(organization.subscriptionExpiry) : null;
  const daysLeft = expiry ? Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / 86400000)) : null;
  const statusMessage = organization?.status === 'pending'
    ? 'Your organization is waiting for approval.'
    : organization?.status === 'suspended'
      ? 'Your organization is suspended. Please contact us.'
      : organization?.status !== 'active'
        ? 'Your organization registration is being reviewed. Please contact support if you need help.'
        : !organization.plan || !expiry
          ? 'You are approved. Choose a plan to start posting.'
          : daysLeft === 0
            ? 'Your plan has ended. Your posts stay saved, but you cannot post new ones until you renew.'
            : daysLeft <= 7
              ? `Your plan ends in ${daysLeft} days. Renew to keep posting.`
              : `Your plan is active until ${expiry.toLocaleDateString()}.`;
  const profileComplete = Boolean(organization?.description && organization?.contactEmail && organization?.contactPhone);
  const checklistItems = [
    { done: profileComplete, text: 'Complete your organization profile', to: '/org/profile' },
    { done: Boolean(organization?.plan), text: 'Choose a plan', to: '/org/subscription' },
    { done: organization?.status === 'active', text: 'Wait for approval', to: '/org' },
    { done: opps.length > 0, text: 'Post your first opportunity', to: '/org/opportunities' },
  ];
  const atPostLimit = organization?.plan && stats?.activePosts >= organization.plan.maxActivePosts;

  if (loading) return <div className="container section"><div className="full-span"><EmptyState title="Loading…" /></div></div>;

  return (
    <OrgLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>{en.org.dashboard}</h1>
          <Link to="/org/opportunities" className="button button-primary">{en.org.createOpportunity}</Link>
        </div>
        <div className={`org-status-banner ${organization?.status === 'suspended' ? 'is-danger' : daysLeft !== null && daysLeft <= 7 ? 'is-warning' : ''}`} role="status">{statusMessage}</div>
        <section className="resident-guide-card org-checklist">
          <h2>Set up your organization</h2>
          <ul className="checklist">
            {checklistItems.map((item) => <li key={item.text}><span aria-hidden="true">{item.done ? '✓' : '○'}</span><Link to={item.to}>{item.text}</Link></li>)}
          </ul>
        </section>
        {atPostLimit && <div className="org-status-banner is-warning">You have reached your limit of {organization.plan.maxActivePosts} active posts. Close one or upgrade your plan.</div>}
        <section className="org-posting-guide">
          <h2>Tips for a good post</h2>
          <p>Use a clear title. Say exactly what the person will do. List the requirements honestly. Explain how to apply and where to go. Add a deadline.</p>
          <strong>Warning: Never ask applicants to pay.</strong>
        </section>
        <div className="stats-grid">{metrics.map((item) => <StatCard key={item.label} {...item} />)}</div>
        <div className="recent-section">
          <div className="section-row">
            <h2>{en.org.recentOpportunities}</h2>
            <Link to="/org/opportunities" className="text-link">{en.org.viewAll} <span aria-hidden="true">→</span></Link>
          </div>
          {opps.length ? (
            <div className="opportunity-grid">{opps.map((opp) => <OpportunityCard key={opp._id} opportunity={opp} compact />)}</div>
          ) : (
            <div className="full-span"><EmptyState title={en.org.noOpportunities} description={en.org.createFirstOpp} /></div>
          )}
        </div>
      </div>
    </OrgLayout>
  );
}