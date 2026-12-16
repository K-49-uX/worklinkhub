import { useEffect, useState } from 'react';
import { Search, CreditCard, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Badge from '../../components/Badge.jsx';
import en from '../../content/en.js';

export default function AdminPayments() {
  const navigate = useNavigate();
  const [payments, setPayments] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const [actLoading, setActLoading] = useState(new Set());

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/admin/payments', { params: { q: filters.q, status: filters.status, page: filters.page, limit: 10 } })
      .then((res) => { if (live) setPayments(res.data); })
      .catch(() => toast.error('Could not load payments'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [filters.q, filters.status, filters.page, navigate]);

  const updatePayment = async (id, newStatus) => {
    setActLoading((prev) => new Set([...prev, id]));
    try {
      const endpoint = newStatus === 'confirmed' ? '/confirm' : '/reject';
      await api.patch(`/admin/payments/${id}${endpoint}`);
      toast.success(newStatus === 'confirmed' ? en.admin.paymentConfirmed : en.admin.paymentRejected);
      setPayments({ ...payments, data: payments.data.map((p) => (p._id === id ? { ...p, status: newStatus } : p)) });
    } catch (err) {
      toast.error(err.response?.data?.message || en.admin.updateFailed);
    } finally {
      setActLoading((prev) => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  return (
    <AdminLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>{en.admin.payments}</h1>
        </div>

        <div className="filters-row">
          <Input label={en.admin.search} name="q" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })} placeholder={en.admin.searchPayments} leftIcon={<Search size={16} />} />
          <Button variant="ghost" onClick={() => setFilters({ ...filters, status: '', page: 1 })}>{en.admin.all}</Button>
          {['pending', 'confirmed', 'rejected'].map((st) => (
            <Button key={st} variant={filters.status === st ? 'primary' : 'ghost'} onClick={() => setFilters({ ...filters, status: st, page: 1 })}>{en.statuses[st]}</Button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{en.admin.org}</th>
                <th>{en.admin.plan}</th>
                <th>{en.admin.amount}</th>
                <th>{en.admin.reference}</th>
                <th>{en.admin.status}</th>
                <th>{en.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6">Loading…</td></tr>
              ) : payments.data.length ? (
                payments.data.map((p) => (
                  <tr key={p._id}>
                    <td>{p.organization?.name || '—'}</td>
                    <td>{p.plan?.name || '—'}</td>
                    <td>{p.amount}</td>
                    <td>{p.reference}</td>
                    <td><span className={`badge badge-${p.status}`}>{en.statuses[p.status]}</span></td>
                    <td>
                      {p.status === 'pending' && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => updatePayment(p._id, 'confirmed')} disabled={actLoading.has(p._id)}><Check size={14} /></Button>
                          <Button variant="ghost" size="sm" onClick={() => updatePayment(p._id, 'rejected')} disabled={actLoading.has(p._id)}><X size={14} /></Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="6">{en.admin.noPayments}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {payments.pages > 1 && (
          <div className="pagination">
            <Button variant="ghost" disabled={payments.page === 1} onClick={() => setFilters({ ...filters, page: payments.page - 1 })}>Prev</Button>
            <span className="page-info">{payments.page} of {payments.pages}</span>
            <Button variant="ghost" disabled={payments.page === payments.pages} onClick={() => setFilters({ ...filters, page: payments.page + 1 })}>Next</Button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}