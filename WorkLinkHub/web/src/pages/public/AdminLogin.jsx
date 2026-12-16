import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout.jsx';
import Button from '../../components/Button.jsx';
import DemoAccounts from '../../components/DemoAccounts.jsx';
import Input from '../../components/Input.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import en from '../../content/en.js';

const adminOnlyMessage = 'This page is for administrators only.';

export default function AdminLogin() {
  const { login, logout, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (user && user.role !== 'superadmin') {
      logout();
      setError(adminOnlyMessage);
    }
    setSessionReady(true);
  }, [authLoading, logout, user?.role]);

  if (!sessionReady || authLoading) {
    return <main className="admin-login-loading" aria-label="Loading administrator sign in" />;
  }
  if (user?.role === 'superadmin') return <Navigate to="/admin" replace />;

  const update = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!values.identifier || !values.password) {
      setError(en.auth.required);
      return;
    }

    setSubmitting(true);
    try {
      const session = await login(values, { requiredRole: 'superadmin' });
      if (session.user?.role !== 'superadmin') {
        setError(adminOnlyMessage);
        return;
      }
      navigate('/admin', { replace: true });
    } catch (loginError) {
      setError(loginError.response?.data?.message || en.auth.loginFailure);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      aside={false}
      className="admin-auth-layout"
      intro="Sign in with your administrator account to continue."
      title="Administrator sign in"
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {error && <p className="form-alert" role="alert">{error}</p>}
        <Input label={en.auth.emailOrPhone} name="identifier" type="text" autoComplete="username" placeholder="email, phone, or username" value={values.identifier} onChange={update} required />
        <div className="password-wrap">
          <Input label="Password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={values.password} onChange={update} required />
          <button
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="password-toggle"
            onClick={() => setShowPassword((value) => !value)}
            type="button"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <Button className="auth-submit" loading={submitting} type="submit">Sign in</Button>
      </form>
      <DemoAccounts onSelect={account => setValues({ identifier: account.email, password: account.password })} />
    </AuthLayout>
  );
}
