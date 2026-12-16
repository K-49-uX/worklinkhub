import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Play, Pause, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import OrgLayout from '../../components/OrgLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import en from '../../content/en.js';

const CATEGORIES = [
  { key: 'job', label: en.categories.job },
  { key: 'training', label: en.categories.training },
  { key: 'volunteer', label: en.categories.volunteer },
];

export default function OrgOpportunities() {
  const navigate = useNavigate();
  const [opps, setOpps] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delLoading, setDelLoading] = useState(new Set());
  const [values, setValues] = useState({ title: '', category: 'job', description: '', requirements: '', howToApply: '', location: '', deadline: '', status: 'open' });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/organization/opportunities', { params: { q: filters.q, status: filters.status, page: filters.page, limit: 10 } })
      .then((res) => { if (live) setOpps(res.data); })
      .catch(() => toast.error('Could not load opportunities'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [filters.q, filters.status, filters.page, navigate]);

  const openCreate = () => { setEditMode(false); setEditId(null); setValues({ title: '', category: 'job', description: '', requirements: '', howToApply: '', location: '', deadline: '', status: 'open' }); setModalOpen(true); };
  const openEdit = (opp) => { setEditMode(true); setEditId(opp._id); setValues({ title: opp.title, category: opp.category, description: opp.description, requirements: (opp.requirements || []).join(', '), howToApply: opp.howToApply, location: opp.location || '', deadline: opp.deadline ? new Date(opp.deadline).toISOString().slice(0, 16) : '', status: opp.status }); setModalOpen(true); };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: values.title,
        category: values.category,
        description: values.description,
        howToApply: values.howToApply,
        requirements: values.requirements.split(',').map((r) => r.trim()).filter(Boolean),
        ...(values.location && { location: values.location }),
        ...(values.deadline && { deadline: values.deadline }),
        ...(editMode && { status: values.status }),
      };
      if (editMode) {
        await api.put(`/opportunities/${editId}`, payload);
        toast.success(en.org.opportunityUpdated);
      } else {
        const { data } = await api.post('/opportunities', payload);
        toast.success(`Published. ${data.followersNotified || 0} followers have been notified.`);
      }
      setModalOpen(false);
      setFilters({ ...filters, page: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || en.org.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    setDelLoading((prev) => new Set([...prev, id]));
    try {
      await api.patch(`/opportunities/${id}/status`, { status: newStatus });
      setOpps({ ...opps, data: opps.data.map((o) => (o._id === id ? { ...o, status: newStatus } : o)) });
      toast.success(newStatus === 'open' ? en.opportunityOpened : en.opportunityClosed);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    } finally {
      setDelLoading((prev) => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  const removeOpp = async (id) => {
    if (!window.confirm(en.org.confirmRemove)) return;
    setDelLoading((prev) => new Set([...prev, id]));
    try {
      await api.delete(`/opportunities/${id}`);
      setOpps({ ...opps, data: opps.data.filter((o) => o._id !== id) });
      toast.success(en.org.opportunityRemoved);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove opportunity');
    } finally {
      setDelLoading((prev) => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  const deadlineInput = values.deadline ? values.deadline.slice(0, 16) : '';

  return (
    <OrgLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>{en.org.opportunities}</h1>
          <Button variant="primary" onClick={openCreate} className="create-btn">
            <Plus size={16} /> {en.org.createOpportunity}
          </Button>
        </div>

        <div className="filters-row">
          <Input label={en.org.search} name="q" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })} placeholder={en.org.searchOpps} leftIcon={<Search size={16} />} />
          <Button variant="ghost" onClick={() => setFilters({ ...filters, status: '', page: 1 })}>{en.org.allStatus}</Button>
          {CATEGORIES.map((cat) => (
            <Button key={cat.key} variant={filters.status === cat.key ? 'primary' : 'ghost'} onClick={() => setFilters({ ...filters, status: cat.key, page: 1 })}>{cat.label}</Button>
          ))}
        </div>

        {loading ? (
          <div className="skeleton-list">{[1, 2, 3].map((i) => <div key={i} className="opp-skeleton" />)}</div>
        ) : opps.data.length ? (
          <div className="opportunity-grid">
            {opps.data.map((opp) => (
              <article key={opp._id} className="opportunity-card opp-admin-card">
                <div className="opportunity-card-top">
                  <Badge value={opp.category} />
                  <span className={`status-badge status-${opp.status}`}>{en.statuses[opp.status]}</span>
                </div>
                <h3>{opp.title}</h3>
                <p className="card-description">{opp.description}</p>
                <div className="card-meta">
                  {opp.location && <span>{opp.location}</span>}
                  {opp.deadline && <span>{new Date(opp.deadline).toLocaleDateString()}</span>}
                </div>
                <div className="card-actions">
                  <Button variant="ghost" onClick={() => openEdit(opp)} disabled={delLoading.has(opp._id)}>{en.org.edit}</Button>
                  <Link to={`/org/opportunities/${opp._id}/interested`} className="button button-ghost">{en.org.interestedResidents}</Link>
                  <Button variant="ghost" onClick={() => toggleStatus(opp._id, opp.status)} disabled={delLoading.has(opp._id)}>
                    {opp.status === 'open' ? <Pause size={14} /> : <Play size={14} />}
                  </Button>
                  <Button variant="danger" onClick={() => removeOpp(opp._id)} disabled={delLoading.has(opp._id)}><Trash2 size={16} /></Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="full-span"><EmptyState title={en.org.noOpportunitiesFound} description={en.org.tryAdjustFilters} action={<Button variant="primary" onClick={() => setFilters({ q: '', status: '', page: 1 })}>Clear filters</Button>} /></div>
        )}

        {opps.pages > 1 && (
          <div className="pagination">
            <Button variant="ghost" disabled={opps.page === 1} onClick={() => setFilters({ ...filters, page: opps.page - 1 })}>Prev</Button>
            <span className="page-info">{opps.page} of {opps.pages}</span>
            <Button variant="ghost" disabled={opps.page === opps.pages} onClick={() => setFilters({ ...filters, page: opps.page + 1 })}>Next</Button>
          </div>
        )}

        <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editMode ? en.org.editOpportunity : en.org.createOpportunity}>
          <form onSubmit={submit} className="modal-form">
            <Input label={en.org.title} name="title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} required />
            <Input label={en.org.category} name="category" as="select" value={values.category} onChange={(e) => setValues({ ...values, category: e.target.value })} required>
              {CATEGORIES.map((cat) => <option key={cat.key} value={cat.key}>{cat.label}</option>)}
            </Input>
            <Input label={en.org.description} name="description" as="textarea" rows={3} value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} required />
            <Input label={en.org.requirements} name="requirements" value={values.requirements} onChange={(e) => setValues({ ...values, requirements: e.target.value })} placeholder="e.g. English, Teamwork, Gardening" />
            <Input label={en.org.howToApply} name="howToApply" as="textarea" rows={3} value={values.howToApply} onChange={(e) => setValues({ ...values, howToApply: e.target.value })} required />
            <Input label={en.org.location} name="location" value={values.location} onChange={(e) => setValues({ ...values, location: e.target.value })} />
            <Input label={en.org.deadline} name="deadline" type="datetime-local" value={deadlineInput} onChange={(e) => setValues({ ...values, deadline: e.target.value })} />
            {editMode && (
              <Input label={en.org.status} name="status" as="select" value={values.status} onChange={(e) => setValues({ ...values, status: e.target.value })}>
                <option value="open">{en.statuses.open}</option>
                <option value="closed">{en.statuses.closed}</option>
              </Input>
            )}
            <div className="modal-actions">
              <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{en.components.close}</Button>
              <Button type="submit" loading={saving}>{editMode ? en.org.saveChanges : en.org.publish}</Button>
            </div>
          </form>
        </Modal>
      </div>
    </OrgLayout>
  );
}