import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { Skeleton } from './components/Skeleton.jsx';
import { useAuth } from './context/AuthContext.jsx';
import en from './content/en.js';

const Landing = lazy(() => import('./pages/public/Landing.jsx'));
const InfoPage = lazy(() => import('./pages/public/InfoPage.jsx'));
const Login = lazy(() => import('./pages/public/Login.jsx'));
const AdminLogin = lazy(() => import('./pages/public/AdminLogin.jsx'));
const Register = lazy(() => import('./pages/public/Register.jsx'));
const RegisterOrg = lazy(() => import('./pages/public/RegisterOrg.jsx'));
const Browse = lazy(() => import('./pages/public/Browse.jsx'));
const OpportunityDetail = lazy(() => import('./pages/public/OpportunityDetail.jsx'));
const OrganizationPage = lazy(() => import('./pages/public/OrganizationPage.jsx'));
const Following = lazy(() => import('./pages/resident/Following.jsx'));
const Notifications = lazy(() => import('./pages/resident/Notifications.jsx'));
const Saved = lazy(() => import('./pages/resident/Saved.jsx'));
const Profile = lazy(() => import('./pages/resident/Profile.jsx'));
const Organizations = lazy(() => import('./pages/resident/Organizations.jsx'));
const Settings = lazy(() => import('./pages/resident/Settings.jsx'));
const OrgDashboard = lazy(() => import('./pages/org/Dashboard.jsx'));
const OrgOpportunities = lazy(() => import('./pages/org/Opportunities.jsx'));
const OrgInterested = lazy(() => import('./pages/org/Interested.jsx'));
const OrgProfile = lazy(() => import('./pages/org/Profile.jsx'));
const OrgPreview = lazy(() => import('./pages/org/Preview.jsx'));
const OrgPayments = lazy(() => import('./pages/org/Payments.jsx'));
const OrgSubscription = lazy(() => import('./pages/org/Subscription.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const AdminOrganizations = lazy(() => import('./pages/admin/Organizations.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/Users.jsx'));
const AdminPayments = lazy(() => import('./pages/admin/Payments.jsx'));
const AdminOpportunities = lazy(() => import('./pages/admin/Opportunities.jsx'));
const AdminCommunications = lazy(() => import('./pages/admin/Communications.jsx'));

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Landing />;
  const route = user.role === 'resident' ? '/app/browse' : user.role === 'organization' ? '/org' : '/admin';
  return <Navigate to={route} replace />;
}

function RouteLoading() {
  return (
    <main className="container route-loading" role="status" aria-label={en.components.loading}>
      <Skeleton className="skeleton-title" />
      <Skeleton className="skeleton-line" />
    </main>
  );
}

function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetId = decodeURIComponent(hash.slice(1));
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToHash />
      <Suspense fallback={<RouteLoading />}>
        <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register-organization" element={<RegisterOrg />} />
        <Route path="/about" element={<InfoPage page="about" />} />
        <Route path="/team" element={<InfoPage page="team" />} />
        <Route path="/how-it-works" element={<InfoPage page="how-it-works" />} />
        <Route path="/faq" element={<InfoPage page="faq" />} />
        <Route path="/privacy" element={<InfoPage page="privacy" />} />
        <Route path="/rules" element={<InfoPage page="rules" />} />
        <Route path="/contact" element={<InfoPage page="contact" />} />
        <Route path="/help" element={<InfoPage page="help" />} />
        <Route path="/app/browse" element={<ProtectedRoute roles={['resident']}><Browse /></ProtectedRoute>} />
        <Route path="/app/opportunities/:id" element={<ProtectedRoute roles={['resident']}><OpportunityDetail /></ProtectedRoute>} />
        <Route path="/app/organizations/:id" element={<ProtectedRoute roles={['resident']}><OrganizationPage /></ProtectedRoute>} />
        <Route path="/app/following" element={<ProtectedRoute roles={['resident']}><Following /></ProtectedRoute>} />
        <Route path="/app/notifications" element={<ProtectedRoute roles={['resident']}><Notifications /></ProtectedRoute>} />
        <Route path="/app/saved" element={<ProtectedRoute roles={['resident']}><Saved /></ProtectedRoute>} />
        <Route path="/app/profile" element={<ProtectedRoute roles={['resident']}><Profile /></ProtectedRoute>} />
        <Route path="/app/organizations" element={<ProtectedRoute roles={['resident']}><Organizations /></ProtectedRoute>} />
        <Route path="/app/settings" element={<ProtectedRoute roles={['resident']}><Settings /></ProtectedRoute>} />
        <Route path="/app/*" element={<ProtectedRoute roles={['resident']}><Navigate to="/app/browse" replace /></ProtectedRoute>} />
        <Route path="/org" element={<ProtectedRoute roles={['organization']}><OrgDashboard /></ProtectedRoute>} />
        <Route path="/org/opportunities" element={<ProtectedRoute roles={['organization']}><OrgOpportunities /></ProtectedRoute>} />
        <Route path="/org/opportunities/:id/interested" element={<ProtectedRoute roles={['organization']}><OrgInterested /></ProtectedRoute>} />
        <Route path="/org/profile" element={<ProtectedRoute roles={['organization']}><OrgProfile /></ProtectedRoute>} />
        <Route path="/org/preview" element={<ProtectedRoute roles={['organization']}><OrgPreview /></ProtectedRoute>} />
        <Route path="/org/payments" element={<ProtectedRoute roles={['organization']}><OrgPayments /></ProtectedRoute>} />
        <Route path="/org/subscription" element={<ProtectedRoute roles={['organization']}><OrgSubscription /></ProtectedRoute>} />
        <Route path="/org/*" element={<ProtectedRoute roles={['organization']}><Navigate to="/org" replace /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['superadmin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/organizations" element={<ProtectedRoute roles={['superadmin']}><AdminOrganizations /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['superadmin']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/payments" element={<ProtectedRoute roles={['superadmin']}><AdminPayments /></ProtectedRoute>} />
        <Route path="/admin/opportunities" element={<ProtectedRoute roles={['superadmin']}><AdminOpportunities /></ProtectedRoute>} />
        <Route path="/admin/communications" element={<ProtectedRoute roles={['superadmin']}><AdminCommunications /></ProtectedRoute>} />
        <Route path="/admin/*" element={<ProtectedRoute roles={['superadmin']}><Navigate to="/admin" replace /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
