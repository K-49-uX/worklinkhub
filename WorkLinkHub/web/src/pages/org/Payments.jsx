import { useEffect, useState } from 'react';
import { CreditCard, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import OrgLayout from '../../components/OrgLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Modal from '../../components/Modal.jsx';
import en from '../../content/en.js';

export default function OrgPayments() {
  const navigate = useNavigate();
  const [payments, setPayments] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState({ planId: '', reference: '' });

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/organization/payments', { params: { page: 1, limit: 10 } })
      .then((res) => { if (live) setPayments(res.data); })
      .catch(() => toast.error('Could not load payments'))
      .finally(() => { if (live) setLoading(false); });

    api.get('/plans').then((res) => { if (live) setPlans(res.data); }).catch(() => {});
    return () => { live = false; };
  }, [navigate]);

  const openRequest = () => { setValues({ planId: '', reference: '' }); setModalOpen(true); };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/organization/payments', { planId: values.planId, reference: values.reference });
      toast.success(en.org.paymentRequested);
      setModalOpen(false);
      setPayments({ ...payments, page: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || en.org.paymentFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <OrgLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>{en.org.payments}</h1>
          <Button variant="primary" onClick={openRequest} className="create-btn">
            <Plus size={16} /> {en.org.requestPayment}
          </Button>
        </div>

        <div className="payments-table-wrap">
          <table className="payments-table">
            <thead>
              <tr>
                <th>{en.org.plan}</th>
                <th>{en.org.amount}</th>
                <th>{en.org.reference}</th>
                <th>{en.org.status}</th>
                <th>{en.org.date}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5">Loading…</td></tr>
              ) : payments.data.length ? (
                payments.data.map((p) => (
                  <tr key={p._id}>
                    <td>{p.plan?.name || '—'}</td>
                    <td>{p.amount}</td>
                    <td>{p.reference}</td>
                    <td><span className={`badge badge-${p.status}`}>{en.statuses[p.status]}</span></td>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5">{en.org.noPayments}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={en.org.requestPayment}>
          <form onSubmit={submit} className="modal-form">
            <Input label={en.org.selectPlan} name="planId" as="select" value={values.planId} onChange={(e) => setValues({ ...values, planId: e.target.value })} required>
              <option value="">{en.org.selectPlanHint}</option>
              {plans.map((plan) => <option key={plan._id} value={plan._id}>{plan.name} — {plan.price} ({plan.durationDays} {en.landing.days})</option>)}
            </Input>
            <Input label={en.org.paymentReference} name="reference" value={values.reference} onChange={(e) => setValues({ ...values, reference: e.target.value })} placeholder={en.org.referenceHint} required />
            <div className="modal-actions">
              <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{en.components.close}</Button>
              <Button type="submit" loading={saving}>{en.org.submit}</Button>
            </div>
          </form>
        </Modal>
      </div>
    </OrgLayout>
  );
}