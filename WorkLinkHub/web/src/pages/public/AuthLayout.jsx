import { ArrowLeft, ArrowUpRight, HeartHandshake, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import en from '../../content/en.js';

export default function AuthLayout({ title, intro, children, aside = true, className = '' }) {
  return <main className={`auth-layout ${className}`}>
    <section className="auth-panel"><Link to="/" className="auth-back"><ArrowLeft size={16} />{en.brand}</Link><div className="auth-form-wrap"><div className="auth-heading"><span className="eyebrow">{en.tagline}</span><h1>{title}</h1><p>{intro}</p></div>{children}</div><span className="auth-copyright">{en.footer.rights}</span></section>
    {aside && <aside className="auth-art"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><span className="art-sticker"><HeartHandshake size={23} />{en.components.community}</span><div className="art-copy"><Sparkles size={25} /><h2>{en.components.positiveWork}</h2><p>{en.components.helpText}</p><Link to="/register-organization">{en.components.orgAside} <ArrowUpRight size={15} /></Link></div><div className="art-bottom">{en.brand}<span> · </span>{en.tagline}</div></aside>}
  </main>;
}
