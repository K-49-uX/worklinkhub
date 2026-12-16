import { useEffect, useState } from 'react';
import { ArrowLeft, Mail, Phone, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import OrgLayout from '../../components/OrgLayout.jsx';
import Button from '../../components/Button.jsx';
import en from '../../content/en.js';

export default function OrgInterestedResidents() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/organization/opportunities/${id}/interested`)
      .then((res) => {
        if (active) setResidents(res.data?.data || []);
      })
      .catch(() => toast.error('Could not load interested residents'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, navigate]);

  return (
    <OrgLayout>
      <div className="org-page">
        <div className="page-header">
          <div>
            <h1>{en.org.interestedResidents}</h1>
            <p className="page-subtitle">{en.org.interestedSummary}</p>
          </div>
          <Link to="/org/opportunities" className="button button-ghost">
            <ArrowLeft size={16} /> {en.org.backToOpportunities}
          </Link>
        </div>

        {loading ? (
          <div className="skeleton-list">
            {[1, 2, 3].map((item) => (
              <div key={item} className="opp-skeleton" />
            ))}
          </div>
        ) : residents.length ? (
          <div className="resident-list">
            {residents.map((resident) => {
              const profile = resident.profile || {};
              return (
                <article key={resident._id} className="info-card resident-card">
                  <div className="resident-card-head">
                    <span className="org-avatar large">
                      {resident.name ? resident.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() : 'R'}
                    </span>
                    <div>
                      <h3>{resident.name}</h3>
                      <p>{resident.email}</p>
                    </div>
                  </div>

                  <div className="meta-stack">
                    {profile.skills?.length ? (
                      <div>
                        <strong>{en.org.skills}</strong>
                        <p>{profile.skills.join(', ')}</p>
                      </div>
                    ) : null}
                    {profile.languages?.length ? (
                      <div>
                        <strong>{en.org.languages}</strong>
                        <p>{profile.languages.join(', ')}</p>
                      </div>
                    ) : null}
                    {profile.bio ? (
                      <div>
                        <strong>{en.org.bio}</strong>
                        <p>{profile.bio}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="resident-contact">
                    {profile.phone ? (
                      <a href={`tel:${profile.phone}`} className="contact-link">
                        <Phone size={16} /> {profile.phone}
                      </a>
                    ) : null}
                    {resident.email ? (
                      <a href={`mailto:${resident.email}`} className="contact-link">
                        <Mail size={16} /> {resident.email}
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-panel">
            <UserRound size={32} />
            <h3>{en.org.noInterested}</h3>
            <p>{en.org.noInterestedSummary}</p>
          </div>
        )}
      </div>
    </OrgLayout>
  );
}
