import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, SearchX, AlertTriangle } from 'lucide-react';
import useReveal from '../hooks/useReveal';

export function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useReveal();
  return <Tag ref={ref} className={`reveal ${className}`} {...rest}>{children}</Tag>;
}

export function Stars({ value = 0, size = 16 }) {
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} className={n <= Math.round(value) ? '' : 'off'} />)}
    </span>
  );
}

export function EmptyState({ icon: Icon = SearchX, title, children, action }) {
  return (
    <div className="empty">
      <div className="ico"><Icon size={30} /></div>
      <h3>{title}</h3>
      {children && <p style={{ maxWidth: '44ch' }}>{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <EmptyState icon={AlertTriangle} title="We could not load this" action={onRetry && <button className="btn btn-outline" onClick={onRetry}>Try again</button>}>
      {message}
    </EmptyState>
  );
}

export function Modal({ title, onClose, wide, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmModal({ title, children, confirmLabel = 'Delete', busy, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="muted">{children}</p>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn btn-outline" onClick={onClose}>Keep it</button>
        <button className="btn btn-primary" disabled={busy} onClick={onConfirm}>{busy ? 'Working...' : confirmLabel}</button>
      </div>
    </Modal>
  );
}

export function Breadcrumb({ items }) {
  return (
    <nav className="breadcrumb container" aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={i} style={{ display: 'contents' }}>
          {it.to ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page" style={{ color: 'var(--text)' }}>{it.label}</span>}
          {i < items.length - 1 && <span>/</span>}
        </span>
      ))}
    </nav>
  );
}

export function BikeGridSkeleton({ count = 8 }) {
  return (
    <div className="grid-bikes" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card" style={{ overflow: 'hidden' }}>
          <div className="skeleton" style={{ aspectRatio: '4/3', borderRadius: 0 }} />
          <div style={{ padding: 18, display: 'grid', gap: 12 }}>
            <div className="skeleton" style={{ height: 12, width: '35%' }} />
            <div className="skeleton" style={{ height: 26, width: '75%' }} />
            <div className="skeleton" style={{ height: 22, width: '45%' }} />
            <div className="skeleton" style={{ height: 40 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Field({ label, error, hint, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      {label && <label>{label}</label>}
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

export const statusBadge = (s) => {
  const tone = { approved: 'ok', confirmed: 'ok', delivered: 'ok', resolved: 'ok', paid: 'ok', ready: 'ok', completed: 'ok',
    pending: 'warn', placed: 'warn', 'in-progress': 'warn', new: 'warn', rejected: 'bad', cancelled: 'bad', failed: 'bad' }[s] || '';
  return <span className={`badge ${tone ? `badge-${tone}` : ''}`}>{s}</span>;
};
