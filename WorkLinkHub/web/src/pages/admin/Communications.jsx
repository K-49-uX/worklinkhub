import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';

const REASONS = {
  'asked-for-money': 'Asked me for money',
  'false-information': 'False information',
  'offensive-content': 'Offensive content',
  other: 'Other',
};

export default function AdminCommunications() {
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);
  const [announcement, setAnnouncement] = useState({ audience: 'everyone', title: '', message: '' });
  const [paymentInstructions, setPaymentInstructions] = useState({ method: '', number: '' });
  const [savingInstructions, setSavingInstructions] = useState(false);

  const loadReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const { data } = await api.get('/admin/reports', { params: { status: 'pending', page: 1, limit: 100 } });
      setReports(data.data || []);
      const { data: instructions } = await api.get('/admin/payment-instructions');
      setPaymentInstructions({ method: instructions.method || '', number: instructions.number || '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load reports.');
    } finally {
      setLoadingReports(false);
    }
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);

  const sendAnnouncement = async (event) => {
    event.preventDefault();
    setSavingAnnouncement(true);
    try {
      const { data } = await api.post('/admin/announcements', announcement);
      toast.success(`Announcement sent to ${data.recipientCount} people.`);
      setAnnouncement({ ...announcement, title: '', message: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not send announcement.');
    } finally {
      setSavingAnnouncement(false);
    }
  };

  const resolveReport = async (report, action) => {
    try {
      await api.patch(`/admin/reports/${report._id}`, { action });
      toast.success(action === 'dismiss' ? 'Report dismissed.' : action === 'remove' ? 'Reported post removed.' : 'Organization suspended.');
      setReports((current) => current.filter((item) => item._id !== report._id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update report.');
    }
  };

  const savePaymentInstructions = async (event) => {
    event.preventDefault();
    setSavingInstructions(true);
    try {
      await api.put('/admin/payment-instructions', paymentInstructions);
      toast.success('Payment instructions saved.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save payment instructions.');
    } finally {
      setSavingInstructions(false);
    }
  };

  return (
    <AdminLayout>
      <div className="org-page admin-communications">
        <div className="page-header"><h1>Announcements and reports</h1></div>
        <section className="chart-card">
          <h2>Send an announcement</h2>
          <form className="modal-form" onSubmit={sendAnnouncement}>
            <Input label="Audience" name="audience" as="select" value={announcement.audience} onChange={(event) => setAnnouncement({ ...announcement, audience: event.target.value })}>
              <option value="resident">All residents</option>
              <option value="organization">All organizations</option>
              <option value="everyone">Everyone</option>
            </Input>
            <Input label="Title" name="title" value={announcement.title} maxLength={160} onChange={(event) => setAnnouncement({ ...announcement, title: event.target.value })} required />
            <Input label="Message" name="message" as="textarea" rows={4} maxLength={3000} value={announcement.message} onChange={(event) => setAnnouncement({ ...announcement, message: event.target.value })} required />
            <Button type="submit" loading={savingAnnouncement}>Send</Button>
          </form>
        </section>

        <section className="chart-card">
          <h2>Organization payment instructions</h2>
          <form className="modal-form" onSubmit={savePaymentInstructions}>
            <Input label="Payment method" name="method" maxLength={120} value={paymentInstructions.method} onChange={(event) => setPaymentInstructions({ ...paymentInstructions, method: event.target.value })} required />
            <Input label="Payment number" name="number" maxLength={120} value={paymentInstructions.number} onChange={(event) => setPaymentInstructions({ ...paymentInstructions, number: event.target.value })} required />
            <Button type="submit" loading={savingInstructions}>Save payment instructions</Button>
          </form>
        </section>

        <section className="chart-card full-span">
          <h2>Reports</h2>
          {loadingReports ? <p role="status">Loading...</p> : reports.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Reported item</th><th>Reason</th><th>Reported by</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report._id}>
                      <td>{report.opportunity?.title || 'Opportunity no longer available'}</td>
                      <td>{REASONS[report.reason] || report.reason}{report.details ? <small className="report-details">{report.details}</small> : null}</td>
                      <td>{report.reporter?.name || report.reporter?.email || 'Resident'}</td>
                      <td>{new Date(report.createdAt).toLocaleDateString()}</td>
                      <td>{report.status}</td>
                      <td>
                        <div className="report-actions">
                          <Button variant="danger" onClick={() => resolveReport(report, 'remove')}>Remove post</Button>
                          <Button variant="danger" onClick={() => resolveReport(report, 'suspend')}>Suspend organization</Button>
                          <Button variant="ghost" onClick={() => resolveReport(report, 'dismiss')}>Dismiss</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p>No reports to review.</p>}
        </section>
      </div>
    </AdminLayout>
  );
}
