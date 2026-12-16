import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import OpportunityCard from '../../components/OpportunityCard.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import en from '../../content/en.js';

export default function Saved() {
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/bookmarks')
      .then((res) => { if (live) setBookmarks(res.data.data || []); })
      .catch(() => toast.error('Could not load saved opportunities'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [navigate]);

  const removeBookmark = async (oppId) => {
    try {
      await api.delete(`/bookmarks/${oppId}`);
      setBookmarks(bookmarks.filter((b) => b.opportunity._id !== oppId));
      toast.success('Removed from saved');
    } catch (e) { toast.error('Could not remove bookmark'); }
  };

  if (loading) return <div className="container section"><div className="full-span"><EmptyState title="Loading…" /></div></div>;

  return (
    <>
      <Navbar />
      <main className="container section">
        <h2>Saved</h2>
        {bookmarks.length ? (
          <div className="opportunity-grid">
            {bookmarks.map((b) => {
              const opp = b.opportunity;
              return (
                <article key={b._id} className="opportunity-card saved-card">
                  <div className="opportunity-card-top">
                    <Badge value={opp.category} />
                    {opp.organization?.name && <span className="org-label">{opp.organization.name}</span>}
                  </div>
                  <h3>{opp.title}</h3>
                  <p className="card-description">{opp.description}</p>
                  <div className="card-meta">
                    {opp.location && <span>{opp.location}</span>}
                  </div>
                  <div className="saved-actions">
                    <Link to={`/app/opportunities/${opp._id}`} className="button button-ghost">View</Link>
                    <Button variant="secondary" onClick={() => removeBookmark(opp._id)}>Unsave</Button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="full-span"><EmptyState title="You have not saved anything. Tap the bookmark on an opportunity to keep it here." action={<Link className="button button-primary" to="/app/browse">Find opportunities</Link>} /></div>
        )}
      </main>
      <Footer />
    </>
  );
}
