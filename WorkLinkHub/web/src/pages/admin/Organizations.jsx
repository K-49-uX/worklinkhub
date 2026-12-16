import { useEffect, useState } from 'react';
import { Search, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import en from '../../content/en.js';

export default function AdminOrganizations() {
  const navigate = useNavigate();
  const [orgs, setOrgs] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actLoading, setActLoading] = useState(new Set());
  const [plans, setPlans] = useState([]);
  const [values, setValues] = useState({ status: '', planId: '', extraDays: 0 });

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/admin/organizations', { params: { q: filters.q, status: filters.status, page: filters.page, limit: 10 } })
      .then((res) => { if (live) setOrgs(res.data); })
      .catch(() => toast.error('Could not load organizations'))
      .finally(() => { if (live) setLoading(false); });

    api.get('/plans').then((res) => { if (live) setPlans(res.data); }).catch(() => {});
    return () => { live = false; };
  }, [filters.q, filters.status, filters.page, navigate]);

  const openStatus = (org) => { setEditMode(false); setEditId(org._id); setValues({ status: org.status }); setModalOpen(true); };
  const openSubscription = (org) => { setEditMode(true); setEditId(org._id); setValues({ planId: org.plan?._id || '', extraDays: 0 }); setModalOpen(true); };

  const updateStatus = async () => {
    setActLoading((prev) => new Set([...prev, editId]));
    try {
      await api.patch(`/admin/organizations/${editId}/status`, { status: values.status });
      toast.success(en.admin.orgStatusUpdated);
      setModalOpen(false);
      setFilters({ ...filters, page: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || en.admin.updateFailed);
    } finally {
      setActLoading((prev) => { const n = new Set(prev); n.delete(editId); return n; });
    }
  };

  const updateSubscription = async () => {
    setActLoading((prev) => new Set([...prev, editId]));
    try {
      await api.patch(`/admin/organizations/${editId}/subscription`, { planId: values.planId, extraDays: Number(values.extraDays) || 0 });
      toast.success(en.admin.orgSubscriptionUpdated);
      setModalOpen(false);
      setFilters({ ...filters, page: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || en.admin.updateFailed);
    } finally {
      setActLoading((prev) => { const n = new Set(prev); n.delete(editId); return n; });
    }
  };

  return (
    <AdminLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>{en.admin.organizations}</h1>
        </div>

        <div className="filters-row">
          <Input label={en.admin.search} name="q" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })} placeholder={en.admin.searchOrgs} leftIcon={<Search size={16} />} />
          <Button variant="ghost" onClick={() => setFilters({ ...filters, status: '', page: 1 })}>{en.admin.all}</Button>
          {['pending', 'active', 'suspended', 'rejected'].map((st) => (
            <Button key={st} variant={filters.status === st ? 'primary' : 'ghost'} onClick={() => setFilters({ ...filters, status: st, page: 1 })}>{en.statuses[st]}</Button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{en.admin.orgName}</th>
                <th>{en.admin.contact}</th>
                <th>{en.admin.status}</th>
                <th>{en.admin.plan}</th>
                <th>{en.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5">Loading…</td></tr>
              ) : orgs.data.length ? (
                orgs.data.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <div className="org-cell">
                        <span className="org-avatar">{o.name ? o.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : 'W'}</span>
                        <span>{o.name}</span>
                      </div>
                    </td>
                    <td>{o.contactEmail || '—'}</td>
                    <td><span className={`badge badge-${o.status}`}>{en.statuses[o.status] || o.status}</span></td>
                    <td>{o.plan?.name || '—'}</td>
                    <td>
                      <Button variant="ghost" size="sm" onClick={() => openStatus(o)} disabled={actLoading.has(o._id)}>{en.admin.changeStatus}</Button>
                      <Button variant="ghost" size="sm" onClick={() => openSubscription(o)} disabled={actLoading.has(o._id)}><CreditCard size={14} /></Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5">{en.admin.noOrganizations}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {orgs.pages > 1 && (
          <div className="pagination">
            <Button variant="ghost" disabled={orgs.page === 1} onClick={() => setFilters({ ...filters, page: orgs.page - 1 })}>Prev</Button>
            <span className="page-info">{orgs.page} of {orgs.pages}</span>
            <Button variant="ghost" disabled={orgs.page === orgs.pages} onClick={() => setFilters({ ...filters, page: orgs.page + 1 })}>Next</Button>
          </div>
        )}

        <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editMode ? en.admin.editSubscription : en.admin.changeOrganizationStatus}>
          <form onSubmit={(e) => { e.preventDefault(); editMode ? updateSubscription() : updateStatus(); }} className="modal-form">
            {!editMode && (
              <Input label={en.admin.newStatus} name="status" as="select" value={values.status} onChange={(e) => setValues({ ...values, status: e.target.value })} required>
                <option value="active">{en.statuses.active}</option>
                <option value="suspended">{en.statuses.suspended}</option>
                <option value="rejected">{en.statuses.rejected}</option>
              </Input>
            )}
            {editMode && (
              <>
                <Input label={en.admin.selectPlan} name="planId" as="select" value={values.planId} onChange={(e) => setValues({ ...values, planId: e.target.value })} required>
                  <option value="">{en.admin.selectPlanHint}</option>
                  {plans.map((plan) => <option key={plan._id} value={plan._id}>{plan.name} — {plan.price}</option>)}
                </Input>
                <Input label={en.admin.extraDays} name="extraDays" type="number" value={values.extraDays} onChange={(e) => setValues({ ...values, extraDays: e.target.value })} placeholder="0" />
              </>
            )}
            <div className="modal-actions">
              <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{en.components.close}</Button>
              <Button type="submit" loading={saving || actLoading.has(editId)}>{editMode ? en.admin.save : en.admin.apply}</Button>
            </div>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
}