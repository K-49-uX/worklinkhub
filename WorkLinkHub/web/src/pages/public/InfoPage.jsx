import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import api from '../../api/axios.js';
import { footerPages, publicPages } from '../../content/publicPages.js';

const CONTACT_FIELDS = { name: '', contact: '', message: '' };

export default function InfoPage({ page }) {
  const content = publicPages[page];
  const [organizations, setOrganizations] = useState([]);
  const [values, setValues] = useState(CONTACT_FIELDS);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (page !== 'team') return undefined;
    let active = true;
    api.get('/public/organizations').then(({ data }) => {
      if (active) setOrganizations(data);
    }).catch(() => {
      if (active) toast.error('Could not load verified organizations.');
    });
    return () => { active = false; };
  }, [page]);

  const submitContact = async (event) => {
    event.preventDefault();
    setSending(true);
    setSent(false);
    try {
      await api.post('/support/messages', values);
      setValues(CONTACT_FIELDS);
      setSent(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (!content) return null;

  return (
    <>
      <Navbar />
      <main className="container section info-page">
        <article className="info-content">
          <span className="eyebrow">WorkLinkHub Kakuma</span>
          <h1>{content.title}</h1>
          {content.intro && <p>{content.intro}</p>}
          {page === 'contact' && (
            <section>
              <h2>Contact and support</h2>
              <p>Email or phone support details are not listed yet. The team is online only for now; use this form to reach the platform administrator.</p>
            </section>
          )}
          {content.sections?.map((section) => (
            <section key={section.title || section.list?.[0]}>
              {section.title && <h2>{section.title}</h2>}
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.list && <ol>{section.list.map((item) => <li key={item}>{item}</li>)}</ol>}
              {page === 'team' && section.title === 'Our partners' && (
                organizations.length ? (
                  <ul className="verified-org-list">
                    {organizations.map((organization) => (
                      <li key={organization._id}>
                        <strong>{organization.name}</strong> <span className="info-verified">Verified</span>
                        {organization.description && <p>{organization.description}</p>}
                      </li>
                    ))}
                  </ul>
                ) : <p>No verified organizations are listed yet.</p>
              )}
            </section>
          ))}
          {page === 'contact' && (
            <form className="info-contact-form" onSubmit={submitContact}>
              <Input label="Your name" name="name" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} required maxLength={120} />
              <Input label="Your email or phone" name="contact" value={values.contact} onChange={(event) => setValues({ ...values, contact: event.target.value })} required maxLength={160} />
              <Input label="Your message" name="message" as="textarea" rows={5} value={values.message} onChange={(event) => setValues({ ...values, message: event.target.value })} required maxLength={3000} />
              <Button type="submit" loading={sending}>Send message</Button>
              {sent && <p className="info-success" role="status">Thank you. We will reply as soon as we can.</p>}
            </form>
          )}
          {page === 'help' && (
            <nav aria-label="Help topics">
              <ul>{footerPages.map(([label, href]) => <li key={href}><Link className="text-link" to={href}>{label}</Link></li>)}</ul>
            </nav>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
