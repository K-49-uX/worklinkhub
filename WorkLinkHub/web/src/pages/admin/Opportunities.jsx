import { useEffect, useState } from 'react';
import { Search, BriefcaseBusiness, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Badge from '../../components/Badge.jsx';
import en from '../../content/en.js';

export default function AdminOpportunities() {
  const navigate = useNavigate();
  const [opps, setOpps] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const [actLoading, setActLoading] = useState(new Set());

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/admin/opportunities', { params: { q: filters.q, status: filters.status, page: filters.page, limit: 10 } })
      .then((res) => { if (live) setOpps(res.data); })
      .catch(() => toast.error('Could not load opportunities'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [filters.q, filters.status, filters.page, navigate]);

  const removeOpp = async (id) => {
    if (!window.confirm(en.admin.confirmRemove)) return;
    setActLoading((prev) => new Set([...prev, id]));
    try {
      await api.patch(`/admin/opportunities/${id}/remove`);
      toast.success(en.admin.opportunityRemoved);
      setOpps({ ...opps, data: opps.data.filter((o) => o._id !== id) });
    } catch (err) {
      toast.error(err.response?.data?.message || en.admin.deleteFailed);
    } finally {
      setActLoading((prev) => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  return (
    <AdminLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>{en.admin.opportunities}</h1>
        </div>

        <div className="filters-row">
          <Input label={en.admin.search} name="q" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })} placeholder={en.admin.searchOpps} leftIcon={<Search size={16} />} />
          <Button variant="ghost" onClick={() => setFilters({ ...filters, status: '', page: 1 })}>{en.admin.all}</Button>
          {['open', 'closed', 'removed'].map((st) => (
            <Button key={st} variant={filters.status === st ? 'primary' : 'ghost'} onClick={() => setFilters({ ...filters, status: st, page: 1 })}>{en.statuses[st]}</Button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{en.admin.opportunityTitle}</th>
                <th>{en.admin.organization}</th>
                <th>{en.admin.category}</th>
                <th>{en.admin.status}</th>
                <th>{en.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5">Loading…</td></tr>
              ) : opps.data.length ? (
                opps.data.map((o) => (
                  <tr key={o._id}>
                    <td>{o.title}</td>
                    <td>{o.organization?.name || '—'}</td>
                    <td><Badge value={o.category} /></td>
                    <td><span className={`badge badge-${o.status}`}>{en.statuses[o.status]}</span></td>
                    <td>
                      <Button variant="danger" size="sm" onClick={() => removeOpp(o._id)} disabled={actLoading.has(o._id)}><Trash2 size={16} /></Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5">{en.admin.noOpportunities}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {opps.pages > 1 && (
          <div className="pagination">
            <Button variant="ghost" disabled={opps.page === 1} onClick={() => setFilters({ ...filters, page: opps.page - 1 })}>Prev</Button>
            <span className="page-info">{opps.page} of {opps.pages}</span>
            <Button variant="ghost" disabled={opps.page === opps.pages} onClick={() => setFilters({ ...filters, page: opps.page + 1 })}>Next</Button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}