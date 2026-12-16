export function Skeleton({ className = '' }) { return <span className={`skeleton ${className}`} aria-hidden="true" />; }
export function OpportunitySkeleton() { return <div className="opportunity-card skeleton-card"><Skeleton className="skeleton-chip" /><Skeleton className="skeleton-title" /><Skeleton className="skeleton-line" /><Skeleton className="skeleton-line short" /></div>; }
