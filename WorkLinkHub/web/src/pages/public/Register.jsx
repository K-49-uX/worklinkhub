import { useState } from 'react';
import { Eye, EyeOff, User } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import en from '../../content/en.js';

const normalizePhone = value => value.trim().replace(/[\s().-]/g, '');
const validPhone = value => /^\+[1-9]\d{7,14}$/.test(normalizePhone(value));

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', username: '', email: '', phone: '', password: '' });
  const [contactMethod, setContactMethod] = useState('email');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={user.role === 'resident' ? '/app' : user.role === 'organization' ? '/org' : '/admin'} replace />;

  const update = e => setValues(v => ({ ...v, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault();
    setError('');
    const identifier = values[contactMethod].trim();
    if (!values.name.trim() || !identifier || !values.password) return setError(en.auth.required);
    if (contactMethod === 'email' && !/^\S+@\S+\.\S+$/.test(identifier)) return setError(en.auth.invalidEmail);
    if (contactMethod === 'phone' && !validPhone(identifier)) return setError(en.auth.invalidPhone);
    if (values.password.length < 6) return setError(en.auth.passwordLength);

    setLoading(true);
    try {
      const account = { name: values.name.trim(), username: values.username.trim().toLowerCase() || undefined, password: values.password, [contactMethod]: contactMethod === 'phone' ? normalizePhone(identifier) : identifier.toLowerCase() };
      await register(account);
      toast.success(en.auth.registerSuccess);
      navigate('/app', { replace: true });
    } catch (err) {
      const message = err.response?.data?.message || en.auth.registerFailure;
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return <AuthLayout title={en.auth.registerTitle} intro={en.auth.registerIntro}><form className="auth-form" onSubmit={submit} noValidate>
    {error && <p className="form-alert" role="alert">{error}</p>}
    <Input label={en.auth.name} name="name" autoComplete="name" value={values.name} onChange={update} required />
    <Input label={en.auth.username} name="username" autoComplete="username" value={values.username} onChange={update} placeholder="johndoe" />
    <p className="field-hint">{en.auth.usernameHint}</p>
    <div className="form-grid">
      <Button type="button" variant={contactMethod === 'email' ? 'primary' : 'secondary'} onClick={() => setContactMethod('email')}>{en.auth.useEmail}</Button>
      <Button type="button" variant={contactMethod === 'phone' ? 'primary' : 'secondary'} onClick={() => setContactMethod('phone')}>{en.auth.usePhone}</Button>
    </div>
    {contactMethod === 'email'
      ? <Input label={en.auth.email} name="email" type="email" autoComplete="email" value={values.email} onChange={update} required />
      : <><Input label={en.auth.phone} name="phone" type="tel" autoComplete="tel" placeholder="+254 700 000 000" value={values.phone} onChange={update} required /><p className="field-hint">{en.auth.phoneHint}</p></>}
    <div className="password-wrap"><Input label={en.auth.password} name="password" type={show ? 'text' : 'password'} autoComplete="new-password" value={values.password} onChange={update} minLength={6} required /><button className="password-toggle" type="button" aria-label={show ? en.auth.hidePassword : en.auth.showPassword} onClick={() => setShow(s => !s)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    <p className="field-hint">{en.auth.passwordHint}</p>
    <Button type="submit" loading={loading} className="auth-submit">{en.auth.submitRegister}</Button>
    <p className="auth-switch">{en.auth.haveAccount} <Link to="/login">{en.auth.loginLink}</Link></p><p className="auth-switch">{en.auth.orgQuestion} <Link to="/register-organization">{en.auth.orgLink}</Link></p>
  </form></AuthLayout>;
}
