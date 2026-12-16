import { useEffect, useMemo, useState } from 'react';
import { CircleAlert, CreditCard, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import OrgLayout from '../../components/OrgLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Modal from '../../components/Modal.jsx';
import en from '../../content/en.js';

export default function OrgSubscription() {
  const [org, setOrg] = useState(null);
  const [paymentInstructions, setPaymentInstructions] = useState({ method: '', number: '' });
  const [plans, setPlans] = useState([]);
  const [payments, setPayments] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState({ planId: '', reference: '' });

  const loadData = async () => {
    try {
      const [orgRes, plansRes, paymentsRes, instructionsRes] = await Promise.all([
        api.get('/organization/me'),
        api.get('/plans'),
        api.get('/organization/payments', { params: { page: 1, limit: 6 } }),
        api.get('/organization/payment-instructions'),
      ]);
      setOrg(orgRes.data);
      setPlans(plansRes.data || []);
      setPayments(paymentsRes.data || { data: [], page: 1, pages: 1, total: 0 });
      setPaymentInstructions({ method: instructionsRes.data.method || '', number: instructionsRes.data.number || '' });
    } catch (error) {
      toast.error('Could not load subscription details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentPlanName = useMemo(() => org?.plan?.name || 'No plan selected', [org]);
  const isExpiringSoon = org?.subscriptionExpiry && new Date(org.subscriptionExpiry).getTime() - Date.now() < 7 * 86400000;

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.post('/organization/payments', {
        planId: values.planId,
        reference: values.reference,
      });
      toast.success(en.org.paymentRequested);
      setModalOpen(false);
      setValues({ planId: '', reference: '' });
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || en.org.paymentFailed);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <OrgLayout>
        <div className="org-page"><div className="full-span">Loading subscription…</div></div>
      </OrgLayout>
    );
  }

  return (
    <OrgLayout>
      <div className="org-page">
        <div className="page-header">
          <h1>Your subscription</h1>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <CreditCard size={16} /> {en.org.requestPayment}
          </Button>
        </div>

        <div className="info-card plan-summary">
          <div>
            <p className="eyebrow">{en.org.currentPlan}</p>
            <h3>{currentPlanName}</h3>
          </div>
          <div>
            <p className="eyebrow">{en.org.subscriptionExpiry}</p>
            <h3>{org?.subscriptionExpiry ? new Date(org.subscriptionExpiry).toLocaleDateString() : 'Not active yet'}</h3>
          </div>
          <div>
            <p className="eyebrow">{en.org.status}</p>
            <span className={`badge badge-${org?.status || 'pending'}`}>{en.statuses[org?.status] || org?.status}</span>
          </div>
        </div>

        {isExpiringSoon && (
          <div className="warning-banner">
            <CircleAlert size={18} />
            <span>{en.org.expiringSoon}</span>
          </div>
        )}

        <div className="plan-grid">
          {plans.map((plan) => {
            const isCurrent = currentPlanName === plan.name;
            return (
              <article key={plan._id} className={`plan-card ${isCurrent ? 'active' : ''}`}>
                <div className="plan-header">
                  <div>
                    <p className="eyebrow">{plan.name}</p>
                    <h3>${plan.price}</h3>
                  </div>
                  {isCurrent && <span className="badge badge-active">{en.statuses.active}</span>}
                </div>
                <ul>
                  <li>{plan.durationDays} {en.landing.days}</li>
                  <li>{plan.maxActivePosts} {en.landing.activeLimit}</li>
                </ul>
                <Button variant={isCurrent ? 'ghost' : 'primary'} onClick={() => { setValues({ planId: plan._id, reference: '' }); setModalOpen(true); }}>
                  {isCurrent ? en.org.renewPlan : en.org.choosePlan}
                </Button>
              </article>
            );
          })}
        </div>

        <div className="payments-table-wrap">
          <div className="section-row">
            <h2>{en.org.recentPayments}</h2>
          </div>
          <table className="payments-table">
            <thead>
              <tr>
                <th>{en.org.plan}</th>
                <th>{en.org.amount}</th>
                <th>{en.org.reference}</th>
                <th>{en.org.status}</th>
              </tr>
            </thead>
            <tbody>
              {payments.data.length ? (
                payments.data.map((payment) => (
                  <tr key={payment._id}>
                    <td>{payment.plan?.name || '—'}</td>
                    <td>{payment.amount}</td>
                    <td>{payment.reference}</td>
                    <td><span className={`badge badge-${payment.status}`}>{en.statuses[payment.status] || payment.status}</span></td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="4">{en.org.noPayments}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={en.org.requestPayment}>
        <form onSubmit={submit} className="modal-form">
          <p>Choose a plan, pay using the instructions below, then enter your payment reference.</p>
          <p className="payment-instructions">
            {paymentInstructions.method && paymentInstructions.number
              ? `Payment method: ${paymentInstructions.method}. Payment number: ${paymentInstructions.number}.`
              : 'Payment instructions are not available yet. Contact the administrator.'}
          </p>
          <Input label={en.org.selectPlan} name="planId" as="select" value={values.planId} onChange={(e) => setValues({ ...values, planId: e.target.value })} required>
            <option value="">{en.org.selectPlanHint}</option>
            {plans.map((plan) => (
              <option key={plan._id} value={plan._id}>{plan.name} — ${plan.price}</option>
            ))}
          </Input>
          <Input label={en.org.paymentReference} name="reference" value={values.reference} onChange={(e) => setValues({ ...values, reference: e.target.value })} placeholder={en.org.referenceHint} required />
          <div className="modal-actions">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>{en.components.close}</Button>
            <Button type="submit" loading={saving}>{en.org.submit}</Button>
          </div>
        </form>
      </Modal>
    </OrgLayout>
  );
}
