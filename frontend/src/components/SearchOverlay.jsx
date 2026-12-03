import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, X, SearchX } from 'lucide-react';
import api from '../services/api';
import useDebounce from '../hooks/useDebounce';
import BikeImage from './BikeImage';
import { formatINR } from '../utils/format';

const POPULAR = ['Royal Enfield', '350', 'Electric', 'Adventure Bikes', 'Yamaha'];

export default function SearchOverlay({ onClose }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [sel, setSel] = useState(-1);
  const dq = useDebounce(q.trim(), 250);
  const input = useRef(null);

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    if (!dq) { setRes(null); return undefined; }
    let on = true;
    api.get('/bikes/suggest', { params: { q: dq } }).then((r) => on && (setRes(r.data), setSel(-1))).catch(() => on && setRes({ bikes: [], categories: [] }));
    return () => { on = false; };
  }, [dq]);

  const go = (path) => { onClose(); nav(path); };
  const submit = (term = q.trim()) => term && go(`/bikes?q=${encodeURIComponent(term)}`);
  const items = res ? [...res.categories.map((c) => `/bikes?category=${c.slug}`), ...res.bikes.map((b) => `/bikes/${b.slug}`)] : [];

  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(items.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(-1, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); sel >= 0 ? go(items[sel]) : submit(); }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-box" role="dialog" aria-modal="true" aria-label="Search motorcycles">
        <div className="search-input">
          <Search size={20} />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search by brand, model, category or engine size" aria-label="Search" />
          <button className="icon-btn" onClick={onClose} aria-label="Close search"><X size={20} /></button>
        </div>
        <div className="search-results">
          {!dq && (
            <div style={{ padding: 12 }}>
              <div className="search-group" style={{ padding: 0, marginBottom: 10 }}>Popular searches</div>
              <div className="chips">{POPULAR.map((p) => <button key={p} className="chip" onClick={() => submit(p)}>{p}</button>)}</div>
            </div>
          )}
          {dq && res && res.bikes.length === 0 && res.categories.length === 0 && (
            <div className="empty" style={{ padding: '36px 16px' }}>
              <div className="ico"><SearchX size={26} /></div>
              <h3>No motorcycles match "{dq}"</h3>
              <p>Try a brand such as Yamaha, a category like Cruiser, or an engine size such as 350.</p>
            </div>
          )}
          {res && res.categories.length > 0 && <div className="search-group">Categories</div>}
          {res?.categories.map((c, i) => (
            <Link key={c.slug} to={`/bikes?category=${c.slug}`} onClick={onClose} className={`search-item ${sel === i ? 'sel' : ''}`}><b>{c.name}</b></Link>
          ))}
          {res && res.bikes.length > 0 && <div className="search-group">Motorcycles</div>}
          {res?.bikes.map((b, i) => (
            <Link key={b._id} to={`/bikes/${b.slug}`} onClick={onClose} className={`search-item ${sel === res.categories.length + i ? 'sel' : ''}`}>
              <span className="search-thumb" style={{ overflow: 'hidden' }}><BikeImage src={b.images?.[0]} alt="" /></span>
              <span style={{ flex: 1 }}><b>{b.brand} {b.model}</b><br /><small className="muted">{b.engineCC ? `${b.engineCC} cc` : 'Electric'}</small></span>
              <b>{formatINR(b.offer?.active ? Math.round(b.price * (1 - b.offer.discountPercent / 100)) : b.price)}</b>
            </Link>
          ))}
          {dq && res && (res.bikes.length > 0 || res.categories.length > 0) && (
            <button className="btn btn-ghost btn-block" onClick={() => submit()}>See all results for "{dq}"</button>
          )}
        </div>
      </div>
    </div>
  );
}
