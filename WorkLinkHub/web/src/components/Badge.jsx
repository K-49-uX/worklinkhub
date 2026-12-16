import en from '../content/en.js';
export default function Badge({ value, children, className = '' }) { const key = String(value || '').toLowerCase(); return <span className={`badge badge-${key} ${className}`}>{children || en.statuses[key] || en.categories[key] || value}</span>; }
