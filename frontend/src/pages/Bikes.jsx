import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, SearchX } from 'lucide-react';
import api, { errMsg } from '../services/api';
import usePageMeta from '../hooks/usePageMeta';
import { useCategories } from '../hooks/useShared';
import BikeCard from '../components/BikeCard';
import { BikeGridSkeleton, EmptyState, ErrorState } from '../components/ui';
import { SORT_OPTIONS, PRICE_BANDS, CC_BANDS, MILEAGE_OPTIONS, FUEL_TYPES } from '../utils/constants';

const LIMIT = 12;
const bandIndex = (bands, p, minKey, maxKey) => {
  const i = bands.findIndex((b) => String(b.min) === (p[minKey] || '') && String(b.max) === (p[maxKey] || ''));
  return i < 0 ? 0 : i;
};

export default function Bikes() {
  const [sp, setSp] = useSearchParams();
  const cats = useCategories();
  const [meta, setMeta] = useState({ brands: [] });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, more: false, error: '' });
  const [panel, setPanel] = useState(false);

  const p = useMemo(() => Object.fromEntries(sp), [sp]);
  const sig = sp.toString();
  const list = (k) => (p[k] ? p[k].split(',') : []);
  const activeCat = cats.find((c) => c.slug === p.category);
  const title = p.q ? `Results for "${p.q}"` : activeCat ? activeCat.name : p.flag === 'offer' ? 'Special offers' : p.flag === 'bestSeller' ? 'Best sellers' : 'All motorcycles';
  usePageMeta(title, `Browse ${title.toLowerCase()} at Sparks Bikes. Filter by brand, price, engine size, mileage and fuel type.`);

  useEffect(() => { api.get('/bikes/meta').then((r) => setMeta(r.data)).catch(() => {}); }, []);

  const fetchPage = useCallback(async (pg, append) => {
    setState((s) => ({ ...s, loading: !append, more: append, error: '' }));
    try {
      const { data } = await api.get('/bikes', { params: { ...Object.fromEntries(new URLSearchParams(sig)), page: pg, limit: LIMIT } });
      setItems((cur) => (append ? [...cur, ...data.bikes] : data.bikes));
      setTotal(data.total);
      setPage(pg);
      setState({ loading: false, more: false, error: '' });
    } catch (e) { setState({ loading: false, more: false, error: errMsg(e) }); }
  }, [sig]);
  useEffect(() => { fetchPage(1, false); }, [fetchPage]);

  const update = (changes) => {
    const next = new URLSearchParams(sig);
    Object.entries(changes).forEach(([k, v]) => (v === '' || v == null || (Array.isArray(v) && !v.length) ? next.delete(k) : next.set(k, Array.isArray(v) ? v.join(',') : v)));
    setSp(next, { replace: true });
  };
  const toggleIn = (key, val) => { const cur = list(key); update({ [key]: cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val] }); };
  const setBand = (bands, i, minKey, maxKey) => update({ [minKey]: bands[i].min, [maxKey]: bands[i].max });

  const chips = [
    p.q && { label: `"${p.q}"`, clear: { q: '' } },
    activeCat && { label: activeCat.name, clear: { category: '' } },
    p.flag && { label: { offer: 'On offer', bestSeller: 'Best sellers', featured: 'Featured', trending: 'Trending', new: 'New arrivals' }[p.flag] || p.flag, clear: { flag: '' } },
    ...list('brand').map((b) => ({ label: b, clear: { brand: list('brand').filter((x) => x !== b) } })),
    ...list('fuelType').map((b) => ({ label: b, clear: { fuelType: list('fuelType').filter((x) => x !== b) } })),
    (p.minPrice || p.maxPrice) && { label: PRICE_BANDS[bandIndex(PRICE_BANDS, p, 'minPrice', 'maxPrice')].label, clear: { minPrice: '', maxPrice: '' } },
    (p.minCC || p.maxCC) && { label: CC_BANDS[bandIndex(CC_BANDS, p, 'minCC', 'maxCC')].label, clear: { minCC: '', maxCC: '' } },
    p.minMileage && { label: `${p.minMileage}+ km/l`, clear: { minMileage: '' } },
    p.availability && { label: p.availability === 'in-stock' ? 'In stock' : 'Out of stock', clear: { availability: '' } },
  ].filter(Boolean);

  return (
    <>
      <div className="page-head"><div className="container"><h1>{title}</h1><p>{state.loading ? 'Loading motorcycles...' : `${total} ${total === 1 ? 'motorcycle' : 'motorcycles'} found`}</p></div></div>
      <div className="container shop">
        {panel && <div className="drawer" style={{ zIndex: 84 }} onClick={() => setPanel(false)} />}
        <aside className={`card filters ${panel ? 'open' : ''}`} aria-label="Filters">
          <div className="row between"><h3>Filters</h3><button className="icon-btn filters-close" onClick={() => setPanel(false)} aria-label="Close filters"><X size={20} /></button></div>
          <div className="filter-group"><label className="label" htmlFor="f-cat">Category</label>
            <select id="f-cat" className="select" value={p.category || ''} onChange={(e) => update({ category: e.target.value })}>
              <option value="">All categories</option>{cats.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
            </select></div>
          <div className="filter-group"><span className="label">Brand</span>
            {(meta?.brands || []).map((b) =>  <label key={b} className="check"><input type="checkbox" checked={list('brand').includes(b)} onChange={() => toggleIn('brand', b)} />{b}</label>)}</div>
          <div className="filter-group"><label className="label" htmlFor="f-price">Price range</label>
            <select id="f-price" className="select" value={bandIndex(PRICE_BANDS, p, 'minPrice', 'maxPrice')} onChange={(e) => setBand(PRICE_BANDS, +e.target.value, 'minPrice', 'maxPrice')}>
              {PRICE_BANDS.map((b, i) => <option key={b.label} value={i}>{b.label}</option>)}</select></div>
          <div className="filter-group"><label className="label" htmlFor="f-cc">Engine capacity</label>
            <select id="f-cc" className="select" value={bandIndex(CC_BANDS, p, 'minCC', 'maxCC')} onChange={(e) => setBand(CC_BANDS, +e.target.value, 'minCC', 'maxCC')}>
              {CC_BANDS.map((b, i) => <option key={b.label} value={i}>{b.label}</option>)}</select></div>
          <div className="filter-group"><span className="label">Fuel type</span>
            {FUEL_TYPES.map((f) => <label key={f} className="check"><input type="checkbox" checked={list('fuelType').includes(f)} onChange={() => toggleIn('fuelType', f)} />{f}</label>)}</div>
          <div className="filter-group"><label className="label" htmlFor="f-mil">Mileage</label>
            <select id="f-mil" className="select" value={p.minMileage || ''} onChange={(e) => update({ minMileage: e.target.value })}>
              {MILEAGE_OPTIONS.map((o) => <option key={o.label} value={o.value}>{o.label}</option>)}</select></div>
          <div className="filter-group"><label className="label" htmlFor="f-av">Availability</label>
            <select id="f-av" className="select" value={p.availability || ''} onChange={(e) => update({ availability: e.target.value })}>
              <option value="">Any</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option></select></div>
          {chips.length > 0 && <button className="btn btn-outline" onClick={() => setSp({}, { replace: true })}>Clear all filters</button>}
          <button className="btn btn-primary filters-close" onClick={() => setPanel(false)}>Show {total} results</button>
        </aside>

        <section>
          <div className="toolbar">
            <button className="btn btn-outline btn-sm filter-toggle" onClick={() => setPanel(true)}><SlidersHorizontal size={16} />Filters{chips.length > 0 && ` (${chips.length})`}</button>
            <div className="row" style={{ marginLeft: 'auto' }}>
              <label className="label" htmlFor="sort">Sort by</label>
              <select id="sort" className="select" style={{ width: 'auto', height: 40 }} value={p.sort || 'popularity'} onChange={(e) => update({ sort: e.target.value })}>
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            </div>
          </div>
          {chips.length > 0 && <div className="chips" style={{ marginBottom: 18 }}>{chips.map((c, i) => <button key={i} className="chip" onClick={() => update(c.clear)} aria-label={`Remove filter ${c.label}`}>{c.label}<X size={13} /></button>)}</div>}

          {state.error ? <ErrorState message={state.error} onRetry={() => fetchPage(1, false)} />
            : state.loading ? <BikeGridSkeleton count={8} />
            : items.length === 0 ? (
              <EmptyState icon={SearchX} title="No motorcycles match these filters" action={<button className="btn btn-primary" onClick={() => setSp({}, { replace: true })}>Clear all filters</button>}>
                Try widening the price range or removing a brand to see more bikes.
              </EmptyState>
            ) : (
              <>
                <div className="grid-bikes">{items.map((b) => <BikeCard key={b._id} bike={b} />)}</div>
                <div style={{ textAlign: 'center', marginTop: 36 }}>
                  <p className="muted" style={{ marginBottom: 12 }}>Showing {items.length} of {total}</p>
                  {items.length < total && <button className="btn btn-outline btn-lg" disabled={state.more} onClick={() => fetchPage(page + 1, true)}>{state.more ? 'Loading...' : 'Load more bikes'}</button>}
                </div>
              </>
            )}
        </section>
      </div>
    </>
  );
}
