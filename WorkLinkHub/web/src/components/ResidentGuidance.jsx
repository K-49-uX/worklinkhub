import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import Button from './Button.jsx';

const TOUR_KEY = 'worklinkhub_welcome_tour_complete';
const SAFETY_KEY = 'worklinkhub_safety_banner_dismissed';
const STEPS = [
  ['Find opportunities.', 'Jobs, training, and volunteer work, all in one place.'],
  ['Follow organizations.', 'Follow the ones you trust. Their new posts come to you.'],
  ['Never miss out.', 'You will get an alert as soon as something new is posted.'],
];

export default function ResidentGuidance() {
  const [tourStep, setTourStep] = useState(null);
  const [showSafety, setShowSafety] = useState(false);
  const [checklist, setChecklist] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!localStorage.getItem(TOUR_KEY)) setTourStep(0);
    setShowSafety(localStorage.getItem(SAFETY_KEY) !== 'true');
    let active = true;
    Promise.all([api.get('/resident/profile'), api.get('/follows'), api.get('/bookmarks')])
      .then(([profile, follows, bookmarks]) => {
        if (active) setChecklist({
          skills: Boolean(profile.data.profile?.skills?.length),
          follows: (follows.data.data || []).length >= 3,
          saved: (bookmarks.data.data || []).length > 0,
        });
      })
      .catch(() => {
        if (active) setError('We could not load your getting-started checklist. Please try again later.');
      });
    return () => { active = false; };
  }, []);

  const finishTour = () => {
    localStorage.setItem(TOUR_KEY, 'true');
    setTourStep(null);
  };
  const dismissSafety = () => {
    localStorage.setItem(SAFETY_KEY, 'true');
    setShowSafety(false);
  };
  const tasks = [
    { key: 'skills', label: 'Add your skills', href: '/app/profile' },
    { key: 'follows', label: 'Follow 3 organizations', href: '/app/organizations' },
    { key: 'saved', label: 'Save an opportunity', href: '/app/browse' },
  ];
  const completeCount = checklist ? tasks.filter((task) => checklist[task.key]).length : 0;

  return (
    <section aria-label="Resident getting started guide">
      {showSafety && (
        <div className="resident-safety-banner" role="note">
          <strong>Stay safe.</strong> Never pay to get a job or training. If someone asks for money, press Report.
          <button type="button" className="icon-button" aria-label="Dismiss safety message" onClick={dismissSafety}>×</button>
        </div>
      )}
      <div className="resident-guide-card">
        <h2>{completeCount === 3 ? 'You are all set. Good luck!' : 'Get started'}</h2>
        {checklist ? (
          <ul className="checklist">
            {tasks.map((task) => (
              <li key={task.key}>
                <span aria-hidden="true">{checklist[task.key] ? '✓' : '○'}</span>
                {checklist[task.key] ? <span>{task.label}</span> : <Link to={task.href}>{task.label}</Link>}
              </li>
            ))}
          </ul>
        ) : <p role={error ? 'alert' : 'status'}>{error || 'Loading...'}</p>}
      </div>
      {tourStep !== null && (
        <div className="tour-backdrop" role="dialog" aria-modal="true" aria-labelledby="welcome-tour-title">
          <div className="tour-card">
            <span className="eyebrow">Welcome to WorkLinkHub</span>
            <h2 id="welcome-tour-title">{STEPS[tourStep][0]}</h2>
            <p>{STEPS[tourStep][1]}</p>
            <div className="tour-actions">
              <Button variant="ghost" onClick={finishTour}>Skip</Button>
              <Button onClick={() => tourStep === STEPS.length - 1 ? finishTour() : setTourStep(tourStep + 1)}>
                {tourStep === STEPS.length - 1 ? 'Get started' : 'Next'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
