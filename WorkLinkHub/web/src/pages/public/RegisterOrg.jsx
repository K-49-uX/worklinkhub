import { useState } from 'react';
import { Check, Eye, EyeOff, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import en from '../../content/en.js';

const normalizeUrl = value => {
  const trimmed = value.trim();
  if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const isValidHttpUrl = value => {
  try {
    const url = new URL(normalizeUrl(value));
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.');
  } catch {
    return false;
  }
};

const isLinkedInUrl = value => {
  if (!isValidHttpUrl(value)) return false;
  try {
    return /(^|\.)linkedin\.com$/i.test(new URL(normalizeUrl(value)).hostname);
  } catch {
    return false;
  }
};

const normalizePhone = value => value.trim().replace(/[\s().-]/g, '');
const isValidPhone = value => /^\+[1-9]\d{7,14}$/.test(normalizePhone(value));

export default function RegisterOrg() {
  const { registerOrganization } = useAuth();
  const [values, setValues] = useState({ name: '', username: '', email: '', phone: '', password: '', organizationName: '', description: '', contactPhone: '', contactEmail: '', website: '', linkedin: '', emergencyContact: '', address: '' });
  const [contactMethod, setContactMethod] = useState('email');
  const [show, setShow] = useState(false); const [error, setError] = useState(''); const [loading, setLoading] = useState(false); const [submitted, setSubmitted] = useState(false);
  const update = e => setValues(v => ({ ...v, [e.target.name]: e.target.value }));
  const submit = async e => { e.preventDefault(); setError(''); const accountContact = values[contactMethod].trim(); if (!values.name.trim() || !accountContact || !values.password || !values.organizationName.trim()) return setError(en.auth.required); if (contactMethod === 'email' && !/^\S+@\S+\.\S+$/.test(accountContact)) return setError(en.auth.invalidEmail); if (contactMethod === 'phone' && !isValidPhone(accountContact)) return setError(en.auth.invalidPhone); if (values.contactEmail && !/^\S+@\S+\.\S+$/.test(values.contactEmail)) return setError(en.auth.invalidEmail); if (values.website && !isValidHttpUrl(values.website)) return setError(en.auth.invalidWebsite); if (values.linkedin && !isLinkedInUrl(values.linkedin)) return setError(en.auth.invalidLinkedin); if (values.password.length < 6) return setError(en.auth.passwordLength); setLoading(true); try { const details = { ...values }; delete details.email; delete details.phone; await registerOrganization({ ...details, username: values.username.trim().toLowerCase() || undefined, [contactMethod]: contactMethod === 'phone' ? normalizePhone(accountContact) : accountContact.toLowerCase(), contactPhone: values.contactPhone.trim(), contactEmail: values.contactEmail.trim(), website: normalizeUrl(values.website), linkedin: normalizeUrl(values.linkedin), emergencyContact: values.emergencyContact.trim(), address: values.address.trim() }); setSubmitted(true); toast.success(en.auth.pendingStatus); } catch (err) { const message = err.response?.data?.message || en.auth.orgFailure; setError(message); toast.error(message); } finally { setLoading(false); } };
  if (submitted) return <AuthLayout title={en.auth.pendingTitle} intro={en.auth.pendingIntro} aside={false}><div className="pending-card"><span className="pending-check"><Check size={24} /></span><span className="eyebrow">{en.auth.pendingStatus}</span><p>{values.organizationName}</p><Link className="button button-primary" to="/">{en.auth.backHome}</Link></div></AuthLayout>;
  return <AuthLayout title={en.auth.orgTitle} intro={en.auth.orgIntro}><form className="auth-form" onSubmit={submit} noValidate>
    {error && <p className="form-alert" role="alert">{error}</p>}
    <Input label={en.auth.name} name="name" autoComplete="name" value={values.name} onChange={update} required />
    <Input label={en.auth.username} name="username" autoComplete="username" value={values.username} onChange={update} placeholder="myorg" />
    <p className="field-hint">{en.auth.usernameHint}</p>
    <div className="form-grid">
      <Button type="button" variant={contactMethod === 'email' ? 'primary' : 'secondary'} onClick={() => setContactMethod('email')}>{en.auth.useEmail}</Button>
      <Button type="button" variant={contactMethod === 'phone' ? 'primary' : 'secondary'} onClick={() => setContactMethod('phone')}>{en.auth.usePhone}</Button>
    </div>
    {contactMethod === 'email'
      ? <Input label={en.auth.email} name="email" type="email" autoComplete="email" value={values.email} onChange={update} required />
      : <><Input label={en.auth.accountPhone} name="phone" type="tel" autoComplete="tel" placeholder="+254 700 000 000" value={values.phone} onChange={update} required /><p className="field-hint">{en.auth.phoneHint}</p></>}
    <div className="password-wrap"><Input label={en.auth.password} name="password" type={show ? 'text' : 'password'} autoComplete="new-password" value={values.password} onChange={update} minLength={6} required /><button className="password-toggle" type="button" aria-label={show ? en.auth.hidePassword : en.auth.showPassword} onClick={() => setShow(s => !s)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    <div className="form-divider"><span>{en.auth.detailsHeading}</span></div>
    <Input label={en.auth.organizationName} name="organizationName" value={values.organizationName} onChange={update} required />
    <Input label={en.auth.description} name="description" as="textarea" rows={3} value={values.description} onChange={update} />
    <div className="form-divider"><span>{en.auth.organizationContactHeading}</span></div>
    <div className="form-grid"><Input label={en.auth.contactPhone} name="contactPhone" type="tel" value={values.contactPhone} onChange={update} /><Input label={en.auth.organizationEmail} name="contactEmail" type="email" autoComplete="email" value={values.contactEmail} onChange={update} /></div>
    <div className="form-grid"><Input label={en.auth.website} name="website" type="url" autoComplete="url" placeholder="example.org" value={values.website} onChange={update} /><Input label={en.auth.linkedin} name="linkedin" type="url" autoComplete="url" placeholder="linkedin.com/company/example" value={values.linkedin} onChange={update} /></div>
    <Input label={en.auth.emergencyContact} name="emergencyContact" placeholder="Name and phone number" value={values.emergencyContact} onChange={update} />
    <Input label={en.auth.address} name="address" value={values.address} onChange={update} />
    <Button type="submit" loading={loading} className="auth-submit">{en.auth.submitOrg}</Button>
    <p className="auth-switch">{en.auth.haveAccount} <Link to="/login">{en.auth.loginLink}</Link></p>
  </form></AuthLayout>;
}
