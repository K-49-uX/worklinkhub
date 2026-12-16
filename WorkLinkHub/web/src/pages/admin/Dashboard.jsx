import { useEffect, useMemo, useState } from 'react';
import { Users, BriefcaseBusiness, CreditCard } from 'lucide-react';
import { BarChart, Bar, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import StatCard from '../../components/StatCard.jsx';
import en from '../../content/en.js';

const PIE_COLORS = ['#2563eb', '#d97706', '#dc2626', '#7c3aed'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingOrganizations, setPendingOrganizations] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);

    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/organizations', { params: { status: 'pending', page: 1, limit: 5 } }),
      api.get('/admin/payments', { params: { status: 'pending', page: 1, limit: 5 } }),
    ])
      .then(([statsRes, orgRes, paymentRes]) => {
        if (!live) return;
        setStats(statsRes.data);
        setPendingOrganizations(orgRes.data?.data || []);
        setPendingPayments(paymentRes.data?.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (live) setLoading(false);
      });

    return () => { live = false; };
  }, [navigate]);

  const organizationBreakdown = useMemo(() => {
    const counts = stats?.organizations || {};
    return Object.entries(counts).map(([status, count]) => ({
      name: en.statuses[status] || status,
      value: Number(count || 0),
    }));
  }, [stats]);

  const categoryData = useMemo(() => Object.entries(stats?.opportunitiesByCategory || {}).map(([key, value]) => ({
    category: en.categories[key] || key,
    count: Number(value || 0),
  })), [stats]);

  const registrationData = useMemo(() => stats?.registrationsPerDay?.map((day) => ({
    date: new Date(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    registrations: day.count,
  })) || [], [stats]);

  const metrics = [
    { label: en.admin.residents, value: stats?.residents ?? '—', icon: Users },
    { label: en.admin.organizations, value: Object.values(stats?.organizations || {}).reduce((sum, value) => sum + Number(value || 0), 0) || '—', icon: BriefcaseBusiness },
    { label: en.admin.activeOpportunities, value: stats?.activeOpportunities ?? '—', icon: BriefcaseBusiness },
    { label: en.admin.confirmedRevenue, value: `$${stats?.confirmedRevenue ?? 0}`, icon: CreditCard },
  ];

  if (loading) return <div className="container section"><div className="full-span">Loading…</div></div>;

  return (
    <AdminLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>{en.admin.dashboard}</h1>
        </div>

        <div className="stats-grid">{metrics.map((item) => <StatCard key={item.label} {...item} />)}</div>

        <div className="admin-charts">
          <div className="chart-card">
            <h3>{en.admin.registrations}</h3>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <LineChart data={registrationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="registrations" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3>{en.admin.opportunitiesByCategory}</h3>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3>{en.admin.organizationsByStatus}</h3>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={organizationBreakdown} dataKey="value" nameKey="name" outerRadius={76} innerRadius={38} label>
                    {organizationBreakdown.map((entry, index) => (
                      <Cell key={`${entry.name}-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3>{en.admin.pendingOrganizations}</h3>
            {pendingOrganizations.length ? (
              <div className="pending-list">
                {pendingOrganizations.map((org) => (
                  <div key={org._id} className="pending-item">
                    <strong>{org.name}</strong>
                    <span>{org.contactEmail}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-copy">{en.admin.noPendingOrganizations}</p>
            )}
          </div>

          <div className="chart-card full-span">
            <h3>{en.admin.pendingPayments}</h3>
            {pendingPayments.length ? (
              <div className="pending-list">
                {pendingPayments.map((payment) => (
                  <div key={payment._id} className="pending-item">
                    <strong>{payment.organization?.name || 'Organization'}</strong>
                    <span>{payment.plan?.name || 'Plan'} · {payment.reference}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-copy">{en.admin.noPendingPayments}</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}