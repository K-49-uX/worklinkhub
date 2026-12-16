import { CalendarDays, MapPin } from 'lucide-react';
import Badge from './Badge.jsx';
import en from '../content/en.js';
export default function OpportunityCard({ opportunity, compact = false, showIcons = true }) {
  const deadline = opportunity.deadline ? new Date(opportunity.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : null;
  return <article className={`opportunity-card ${compact ? 'opportunity-card-compact' : ''}`}>
    <div className="opportunity-card-top"><Badge value={opportunity.category} />{opportunity.organization?.name && <span className="org-label">{opportunity.organization.name}</span>}</div>
    <h3>{opportunity.title}</h3>
    {!compact && <p className="card-description">{opportunity.description}</p>}
    <div className="card-meta">{opportunity.location && <span>{showIcons && <MapPin size={15} />}{opportunity.location}</span>}{deadline && <span>{showIcons && <CalendarDays size={15} />}{en.components.applyBy} {deadline}</span>}</div>
  </article>;
}
