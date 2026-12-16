import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import Badge from '../../components/Badge.jsx';
import OpportunityCard from '../../components/OpportunityCard.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { OpportunitySkeleton } from '../../components/Skeleton.jsx';
import en from '../../content/en.js';
import ResidentGuidance from '../../components/ResidentGuidance.jsx';

const CATEGORIES = [
  { key: '', label: en.nav.browse },
  { key: 'job', label: en.categories.job },
  { key: 'training', label: en.categories.training },
  { key: 'volunteer', label: en.categories.volunteer },
];

export default function Browse() {
  const [data, setData] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', category: '', page: 1 });

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/opportunities', {
        params: { q: filters.q, category: filters.category, page: filters.page, limit: 10 },
      })
      .then((res) => {
        if (live) setData(res.data);
      })
      .catch(() => toast.error('Could not load opportunities'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [filters.q, filters.category, filters.page]);

  return (
    <>
      <Navbar />
      <main id="how-it-works" className="container section">
        <ResidentGuidance />
        <div id="about" className="browse-about" role="region" aria-label="About WorkLinkHub">
          <span className="eyebrow">About WorkLinkHub</span>
          <h1>Helping Kakuma find the next opportunity</h1>
          <p>
            WorkLinkHub is a community platform created by the WorkLinkHub project team to connect
            residents with jobs, training, and volunteer roles while helping local organizations
            reach and support more people.
          </p>
        </div>
        <div className="browse-header">
          <Input
            label={en.landing.find}
            name="q"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })}
            placeholder="Search opportunities…"
          />
        </div>
        <div className="chip-row">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat.key}
              variant={filters.category === cat.key ? 'primary' : 'ghost'}
              className="category-chip"
              onClick={() => setFilters({ ...filters, category: cat.key, page: 1 })}
            >
              {cat.label}
            </Button>
          ))}
        </div>
        {loading ? (
          <div className="skeleton-list">
            {[1, 2, 3].map((i) => <OpportunitySkeleton key={i} />)}
          </div>
        ) : data.data.length ? (
          <div className="opportunity-grid">
            {data.data.map((opp) => (
              <OpportunityCard key={opp._id} opportunity={opp} />
            ))}
          </div>
        ) : (
          <div className="full-span">
            <EmptyState
              title="No opportunities found"
              description="Try adjusting your search or category."
              action={<Button variant="primary" onClick={() => setFilters({ q: '', category: '', page: 1 })}>Clear filters</Button>}
            />
          </div>
        )}
        {data.pages > 1 && (
          <div className="pagination">
            <Button
              variant="ghost"
              disabled={data.page === 1}
              onClick={() => setFilters({ ...filters, page: data.page - 1 })}
            >
              Prev
            </Button>
            <span className="page-info">{data.page} of {data.pages}</span>
            <Button
              variant="ghost"
              disabled={data.page === data.pages}
              onClick={() => setFilters({ ...filters, page: data.page + 1 })}
            >
              Next
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
