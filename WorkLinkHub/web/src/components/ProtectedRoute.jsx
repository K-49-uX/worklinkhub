import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Skeleton } from './Skeleton.jsx';
import en from '../content/en.js';
export default function ProtectedRoute({ roles = [], children }) {
  const { user, loading } = useAuth(); const location = useLocation();
  if (loading) return <main className="container route-loading" aria-label={en.components.loading}><Skeleton className="skeleton-title" /><Skeleton className="skeleton-line" /></main>;
  if (!user) return <Navigate to={roles.includes('superadmin') ? '/admin/login' : '/login'} state={{ from: location }} replace />;
  if (roles.includes('superadmin') && user.role !== 'superadmin') return <Navigate to="/admin/login" state={{ from: location }} replace />;
  if (roles.length && !roles.includes(user.role)) return <Navigate to={user.role === 'organization' ? '/org' : user.role === 'superadmin' ? '/admin' : '/app'} replace />;
  return children;
}
