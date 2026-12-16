import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/public/organizations').then(({ data }) => {
      if (active) setOrganizations(data);
    }).catch((error) => {
      if (active) toast.error(error.response?.data?.message || 'Could not load organizations.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const toggleFollow = async (organization) => {
    try {
      if (organization.isFollowing) await api.delete(`/follows/${organization._id}`);
      else await api.post(`/follows/${organization._id}`);
      setOrganizations((current) => current.map((item) => item._id === organization._id ? { ...item, isFollowing: !item.isFollowing } : item));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <Navbar />
      <main className="container section">
        <div className="section-heading align-left">
          <span className="eyebrow">Verified organizations</span>
          <h1>Find organizations</h1>
          <p>Follow organizations you trust to see their new opportunities and alerts.</p>
        </div>
        {loading ? <p role="status">Loading...</p> : organizations.length ? (
          <div className="opportunity-grid">
            {organizations.map((organization) => (
              <article key={organization._id} className="info-card">
                <span className="info-verified">Verified</span>
                <h2>{organization.name}</h2>
                <p>{organization.description || 'A verified organization in the Kakuma community.'}</p>
                <Button variant={organization.isFollowing ? 'secondary' : 'primary'} onClick={() => toggleFollow(organization)}>
                  {organization.isFollowing ? 'Following' : 'Follow'}
                </Button>
              </article>
            ))}
          </div>
        ) : <EmptyState title="No verified organizations yet." />}
      </main>
      <Footer />
    </>
  );
}
