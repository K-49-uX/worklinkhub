import { useEffect, useState } from 'react';
import { MapPin, CalendarDays, Mail, Phone, ChevronRight } from 'lucide-react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Input from '../../components/Input.jsx';
import Modal from '../../components/Modal.jsx';
import en from '../../content/en.js';

export default function OpportunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [opp, setOpp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get(`/opportunities/${id}`)
      .then((res) => { if (live) setOpp(res.data); })
      .catch((err) => {
        if (live) {
          toast.error(err.response?.data?.message || 'Opportunity not found');
          navigate('/app/browse');
        }
      })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [id, navigate]);

  const toggleBookmark = async () => {
    try {
      const method = opp.isBookmarked ? 'delete' : 'post';
      await api[method](`/bookmarks/${opp._id}`);
      setOpp({ ...opp, isBookmarked: !opp.isBookmarked });
      toast.success(opp.isBookmarked ? 'Removed from saved' : 'Saved');
    } catch (e) { toast.error('Could not save opportunity'); }
  };

  const toggleInterest = async () => {
    try {
      const method = opp.isInterested ? 'delete' : 'post';
      await api[method](`/interests/${opp._id}`);
      setOpp({ ...opp, isInterested: !opp.isInterested });
      toast.success(opp.isInterested ? 'Interest removed' : 'Marked interested');
    } catch (e) { toast.error('Could not mark interest'); }
  };

  const followOrg = async () => {
    try {
      const method = opp.isFollowing ? 'delete' : 'post';
      await api[method](`/follows/${opp.organization._id}`);
      setOpp({ ...opp, isFollowing: !opp.isFollowing });
      toast.success(opp.isFollowing ? 'Unfollowed' : 'Following organization');
    } catch (e) { toast.error('Could not follow organization'); }
  };

  const sendReport = async (event) => {
    event.preventDefault();
    setReporting(true);
    try {
      await api.post(`/opportunities/${opp._id}/report`, { reason: reportReason, details: reportDetails });
      setReportOpen(false);
      setReportReason('');
      setReportDetails('');
      toast.success('Thank you. We will look into it.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setReporting(false);
    }
  };

  const deadline = opp?.deadline ? new Date(opp.deadline) : null;
  const daysLeft = deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 86400000)) : null;

  if (loading) return <div className="container section"><div className="full-span"><EmptyState title="Loading opportunity…" /></div></div>;
  if (!opp) return null;

  return (
    <>
      <Navbar />
      <main className="container section">
        <Link to="/app/browse" className="back-link"><ChevronRight size={14} /> Back to browse</Link>
        <article className="detail-card">
          <div className="detail-top">
            <Badge value={opp.category} />
            <span className="org-label">Posted by {opp.organization?.name}</span>
            <span className="info-verified">Verified</span>
          </div>
          <h1>{opp.title}</h1>
          <div className="detail-meta">
            <span><MapPin size={15} /> {opp.location}</span>
            {deadline && <span><CalendarDays size={15} /> Deadline: {deadline.toLocaleDateString()} · {daysLeft} days left</span>}
            <span>{opp.interestedCount || 0} people interested</span>
          </div>
          <div className="detail-section">
            <h3>About</h3>
            <p>{opp.description}</p>
          </div>
          {opp.requirements && opp.requirements.length && (
            <div className="detail-section">
              <h3>Requirements</h3>
              <ul className="requirements-list">
                {opp.requirements.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
          )}
          <div className="detail-section">
            <h3>How to apply</h3>
            <p>{opp.howToApply}</p>
            {opp.organization?.contactEmail && <p><Mail size={14} /> {opp.organization.contactEmail}</p>}
            {opp.organization?.contactPhone && <p><Phone size={14} /> {opp.organization.contactPhone}</p>}
          </div>
          <div className="detail-actions">
            <Button variant="ghost" onClick={followOrg} className="action-btn">
              {opp.isFollowing ? 'Following' : 'Follow'}
            </Button>
            <Button onClick={toggleBookmark} className="action-btn">
              {opp.isBookmarked ? 'Saved' : 'Save'}
            </Button>
            <Button variant={opp.isInterested ? 'secondary' : 'primary'} onClick={toggleInterest} className="action-btn">
              {opp.isInterested ? 'Interest sent' : 'I am interested'}
            </Button>
            <Button variant="secondary" onClick={() => setReportOpen(true)} className="action-btn">Report</Button>
          </div>
        </article>
      </main>
      <Footer />
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report this">
        <form className="modal-form" onSubmit={sendReport}>
          <div className="report-options">
            {[
              ['asked-for-money', 'Asked me for money'],
              ['false-information', 'False information'],
              ['offensive-content', 'Offensive content'],
              ['other', 'Other'],
            ].map(([value, label]) => (
              <label key={value}>
                <input type="radio" name="report-reason" value={value} checked={reportReason === value} onChange={(event) => setReportReason(event.target.value)} required />
                {label}
              </label>
            ))}
          </div>
          <Input label="Details (optional)" name="details" as="textarea" rows={3} maxLength={1000} value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} />
          <div className="modal-actions">
            <Button type="button" variant="secondary" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button type="submit" loading={reporting} disabled={!reportReason}>Send report</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
