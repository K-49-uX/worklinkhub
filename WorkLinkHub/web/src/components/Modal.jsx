import { useEffect } from 'react';
import { X } from 'lucide-react';
import en from '../content/en.js';
export default function Modal({ open, onClose, title, children }) {
  useEffect(() => { if (!open) return undefined; const key = e => e.key === 'Escape' && onClose?.(); window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [open, onClose]);
  if (!open) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose?.()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-head"><h2 id="modal-title">{title}</h2><button className="icon-button" aria-label={en.components.close} onClick={onClose}><X size={19} /></button></div>{children}</section></div>;
}
