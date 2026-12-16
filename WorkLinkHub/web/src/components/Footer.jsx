import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import en from '../content/en.js';
import { footerPages } from '../content/publicPages.js';
export default function Footer() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const isNearBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 50;
      if (isNearBottom && !isVisible) {
        setIsVisible(true);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="brand footer-brand"><span className="brand-mark">W</span><span>{en.brand}</span></Link>
          <p>WorkLinkHub Kakuma. Opportunities, closer to you.</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          {footerPages.map(([label, href]) => <Link key={href} to={href}>{label}</Link>)}
        </nav>
        <span>{en.footer.rights}</span>
      </div>
    </footer>
  );
}
