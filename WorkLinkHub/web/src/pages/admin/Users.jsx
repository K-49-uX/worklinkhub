import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import en from '../../content/en.js';

export default function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actLoading, setActLoading] = useState(new Set());
  const [values, setValues] = useState({ status: '' });

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/admin/users', { params: { search: filters.q, status: filters.status, page: filters.page, limit: 10 } })
      .then((res) => { if (live) setUsers(res.data); })
      .catch(() => toast.error('Could not load users'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [filters.q, filters.status, filters.page, navigate]);

  const openStatus = (u) => { setEditId(u._id); setValues({ status: u.status }); setModalOpen(true); };

  const updateStatus = async () => {
    setActLoading((prev) => new Set([...prev, editId]));
    try {
      await api.patch(`/admin/users/${editId}/status`, { status: values.status });
      toast.success(en.admin.userStatusUpdated);
      setModalOpen(false);
      setFilters({ ...filters, page: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || en.admin.updateFailed);
    } finally {
      setActLoading((prev) => { const n = new Set(prev); n.delete(editId); return n; });
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm(en.admin.confirmDelete)) return;
    setActLoading((prev) => new Set([...prev, id]));
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success(en.admin.userDeleted);
      setFilters({ ...filters, page: 1 });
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
          <h1>{en.admin.users}</h1>
        </div>

        <div className="filters-row">
          <Input label={en.admin.search} name="q" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })} placeholder={en.admin.searchUsers} leftIcon={<Search size={16} />} />
          <Button variant="ghost" onClick={() => setFilters({ ...filters, status: '', page: 1 })}>{en.admin.all}</Button>
          {['active', 'suspended'].map((st) => (
            <Button key={st} variant={filters.status === st ? 'primary' : 'ghost'} onClick={() => setFilters({ ...filters, status: st, page: 1 })}>{en.statuses[st]}</Button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{en.admin.userName}</th>
                <th>Email / phone</th>
                <th>{en.admin.status}</th>
                <th>{en.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4">Loading…</td></tr>
              ) : users.data.length ? (
                users.data.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="org-cell">
                        <span className="org-avatar">{u.name ? u.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : 'U'}</span>
                        <span>{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email || u.phone}</td>
                    <td><span className={`badge badge-${u.status}`}>{en.statuses[u.status] || u.status}</span></td>
                    <td>
                      <Button variant="ghost" size="sm" onClick={() => openStatus(u)} disabled={actLoading.has(u._id)}>{en.admin.changeStatus}</Button>
                      <Button variant="danger" size="sm" onClick={() => deleteUser(u._id)} disabled={actLoading.has(u._id)}>{en.admin.delete}</Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="4">{en.admin.noUsers}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {users.pages > 1 && (
          <div className="pagination">
            <Button variant="ghost" disabled={users.page === 1} onClick={() => setFilters({ ...filters, page: users.page - 1 })}>Prev</Button>
            <span className="page-info">{users.page} of {users.pages}</span>
            <Button variant="ghost" disabled={users.page === users.pages} onClick={() => setFilters({ ...filters, page: users.page + 1 })}>Next</Button>
          </div>
        )}

        <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={en.admin.changeUserStatus}>
          <form onSubmit={(e) => { e.preventDefault(); updateStatus(); }} className="modal-form">
            <Input label={en.admin.newStatus} name="status" as="select" value={values.status} onChange={(e) => setValues({ ...values, status: e.target.value })} required>
              <option value="active">{en.statuses.active}</option>
              <option value="suspended">{en.statuses.suspended}</option>
            </Input>
            <div className="modal-actions">
              <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{en.components.close}</Button>
              <Button type="submit" loading={saving || actLoading.has(editId)}>{en.admin.apply}</Button>
            </div>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
}
