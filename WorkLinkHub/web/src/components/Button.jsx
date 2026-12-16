import { LoaderCircle } from 'lucide-react';
export default function Button({ children, variant = 'primary', className = '', loading = false, disabled = false, type = 'button', ...props }) {
  return <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={`button button-${variant} ${className}`} {...props}>{loading ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : null}{children}</button>;
}
