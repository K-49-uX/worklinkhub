import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout.jsx';
import Button from '../../components/Button.jsx';
import DemoAccounts from '../../components/DemoAccounts.jsx';
import Input from '../../components/Input.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import en from '../../content/en.js';

export default function Login() {
  const { login, user } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [values, setValues] = useState({ identifier: '', password: '' }); const [show, setShow] = useState(false); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  if (user) return <Navigate to={user.role === 'resident' ? '/app' : user.role === 'organization' ? '/org' : '/admin'} replace />;
  const update = e => setValues(v => ({ ...v, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setError('');
    if (!values.identifier || !values.password) return setError(en.auth.required);
    setLoading(true);
    try { const session = await login({ identifier: values.identifier.trim(), password: values.password }); toast.success(en.auth.loginSuccess); const route = session.user.role === 'resident' ? '/app' : session.user.role === 'organization' ? '/org' : '/admin'; navigate(location.state?.from?.pathname || route, { replace: true }); }
    catch (err) { const message = err.response?.data?.message || en.auth.loginFailure; setError(message); toast.error(message); }
    finally { setLoading(false); }
  };
  return <AuthLayout title={en.auth.loginTitle} intro={en.auth.loginIntro}><form className="auth-form" onSubmit={submit} noValidate>
    {error && <p className="form-alert" role="alert">{error}</p>}
    <Input label={en.auth.emailOrPhone} name="identifier" type="text" autoComplete="username" placeholder="email, phone, or username" value={values.identifier} onChange={update} required />
    <div className="password-wrap"><Input label={en.auth.password} name="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={values.password} onChange={update} required /><button className="password-toggle" type="button" aria-label={show ? en.auth.hidePassword : en.auth.showPassword} onClick={() => setShow(s => !s)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    <Button type="submit" loading={loading} className="auth-submit">{en.auth.submitLogin}</Button>
    <p className="auth-switch">{en.auth.noAccount} <Link to="/register">{en.auth.registerLink}</Link></p>
    <p className="auth-switch">{en.auth.orgQuestion} <Link to="/register-organization">{en.auth.orgLink}</Link></p>
  </form><DemoAccounts onSelect={account => setValues({ identifier: account.email, password: account.password })} /></AuthLayout>;
}
