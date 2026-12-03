import { useState } from 'react';
import { Plus, Pencil, Trash2, X, Star } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useAsync from '../../hooks/useAsync';
import usePageMeta from '../../hooks/usePageMeta';
import { useToast } from '../../context/ToastContext';
import { useCategories } from '../../hooks/useShared';
import BikeImage from '../../components/BikeImage';
import { Modal, ConfirmModal, Field, ErrorState } from '../../components/ui';
import { formatINR } from '../../utils/format';

const EMPTY = { brand: '', model: '', category: '', price: '', engineCC: '', power: '', torque: '', mileage: '', rangeKm: '', fuelType: 'Petrol', transmission: '', fuelCapacity: '', brakes: '', abs: '', kerbWeight: '', warranty: '', description: '', stock: '', featured: false, trending: false, bestSeller: false };
const colorsToText = (c = []) => c.map((x) => `${x.name} ${x.hex || ''}`.trim()).join('\n');
const textToColors = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^(.*?)\s*(#[0-9a-fA-F]{3,8})?$/); return { name: m[1], hex: m[2] || '#888888' }; });
const variantsToText = (v = []) => v.map((x) => `${x.name} | ${x.price}`).join('\n');
const textToVariants = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [name, price] = l.split('|').map((s) => s.trim()); return { name, price: Number(price) || 0 }; });

function BikeForm({ bike, cats, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(bike ? { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, k === 'category' ? bike.category?._id || '' : bike[k] ?? EMPTY[k]])) } : EMPTY);
  const [colors, setColors] = useState(colorsToText(bike?.colors));
  const [variants, setVariants] = useState(variantsToText(bike?.variants));
  const [existing, setExisting] = useState(bike?.images || []);
  const [files, setFiles] = useState([]);
  const [urls, setUrls] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.brand.trim()) er.brand = 'Required'; if (!f.model.trim()) er.model = 'Required'; if (!f.category) er.category = 'Choose a category';
    if (!(Number(f.price) > 0)) er.price = 'Enter a price'; if (f.engineCC === '' || Number(f.engineCC) < 0) er.engineCC = 'Enter engine cc (0 for electric)';
    if (f.stock === '' || Number(f.stock) < 0) er.stock = 'Enter stock';
    setErrors(er);
    if (Object.keys(er).length) return;
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
    fd.append('colors', JSON.stringify(textToColors(colors)));
    fd.append('variants', JSON.stringify(textToVariants(variants)));
    fd.append('existingImages', JSON.stringify(existing));
    fd.append('imageUrls', urls);
    files.forEach((file) => fd.append('images', file));
    setBusy(true);
    try {
      await (bike ? api.put(`/admin/bikes/${bike._id}`, fd) : api.post('/admin/bikes', fd));
      toast.success(bike ? 'Motorcycle updated' : 'Motorcycle added');
      onSaved();
    } catch (x) { toast.error(errMsg(x)); } finally { setBusy(false); }
  };
  const inp = (k, label, props = {}) => <Field label={label} error={errors[k]}><input className={`input ${errors[k] ? 'invalid' : ''}`} value={f[k]} onChange={set(k)} {...props} /></Field>;

  return (
    <Modal wide title={bike ? `Edit ${bike.brand} ${bike.model}` : 'Add motorcycle'} onClose={onClose}>
      <form className="stack" onSubmit={submit} noValidate>
        <div className="form-grid">
          {inp('brand', 'Brand')}{inp('model', 'Model')}
          <Field label="Category" error={errors.category}><select className={`select ${errors.category ? 'invalid' : ''}`} value={f.category} onChange={set('category')}><option value="">Select</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></Field>
          <Field label="Fuel type"><select className="select" value={f.fuelType} onChange={set('fuelType')}><option>Petrol</option><option>Electric</option><option>Hybrid</option></select></Field>
          {inp('price', 'Price (₹, ex-showroom)', { type: 'number', min: 1 })}{inp('stock', 'Stock (units)', { type: 'number', min: 0 })}
          {inp('engineCC', 'Engine capacity (cc, 0 for electric)', { type: 'number', min: 0, step: '0.1' })}{inp('power', 'Maximum power', { placeholder: '40 PS @ 8,000 rpm' })}
          {inp('torque', 'Maximum torque', { placeholder: '37.5 Nm @ 6,500 rpm' })}{inp('transmission', 'Transmission', { placeholder: '6-speed' })}
          {inp('mileage', 'Mileage (km/l)', { type: 'number', min: 0, step: '0.1' })}{inp('rangeKm', 'Range (km, electric)', { type: 'number', min: 0 })}
          {inp('fuelCapacity', 'Fuel tank (L) or battery (kWh)', { type: 'number', min: 0, step: '0.1' })}{inp('kerbWeight', 'Kerb weight (kg)', { type: 'number', min: 0 })}
          {inp('brakes', 'Brakes')}{inp('abs', 'ABS', { placeholder: 'Dual channel' })}
          <div className="full">{inp('warranty', 'Warranty details')}</div>
          <Field label="Description" className="full"><textarea className="textarea" value={f.description} onChange={set('description')} /></Field>
          <Field label="Colours (one per line: name then hex)" hint="Example: Racing Red #c8102e"><textarea className="textarea" value={colors} onChange={(e) => setColors(e.target.value)} /></Field>
          <Field label="Variants (one per line: name | price)" hint="Example: ABS Special | 215000"><textarea className="textarea" value={variants} onChange={(e) => setVariants(e.target.value)} /></Field>
        </div>
        <div className="row" style={{ gap: 20 }}>
          {[['featured', 'Featured (home hero)'], ['trending', 'Trending'], ['bestSeller', 'Best seller']].map(([k, l]) => <label key={k} className="check"><input type="checkbox" checked={f[k]} onChange={set(k)} />{l}</label>)}
        </div>
        <div className="stack"><span className="label">Images (the first image is the cover)</span>
          {existing.length > 0 && <div className="thumb-row">{existing.map((src) => <div className="t" key={src}><BikeImage src={src} alt="" /><button type="button" onClick={() => setExisting(existing.filter((x) => x !== src))} aria-label="Remove image"><X size={12} /></button></div>)}</div>}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="input" style={{ paddingTop: 10 }} onChange={(e) => setFiles([...e.target.files].slice(0, 10))} />
          {files.length > 0 && <span className="hint">{files.length} new file(s) selected. Max 5 MB each.</span>}
          <Field label="Or paste image URLs (one per line)"><textarea className="textarea" style={{ minHeight: 70 }} value={urls} onChange={(e) => setUrls(e.target.value)} placeholder="https://..." /></Field>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : bike ? 'Save changes' : 'Add motorcycle'}</button></div>
      </form>
    </Modal>
  );
}

export default function AdminBikes() {
  usePageMeta('Manage motorcycles');
  const toast = useToast();
  const cats = useCategories();
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useAsync(() => api.get('/admin/bikes', { params: { q } }).then((r) => r.data.bikes), [q]);
  const [form, setForm] = useState(null); // null | {} (new) | bike
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const quick = async (b, patch) => { try { await api.put(`/admin/bikes/${b._id}`, patch); reload(); } catch (x) { toast.error(errMsg(x)); } };
  const remove = async () => { setBusy(true); try { await api.delete(`/admin/bikes/${del._id}`); toast.success('Motorcycle deleted'); setDel(null); reload(); } catch (x) { toast.error(errMsg(x)); } finally { setBusy(false); } };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="row between"><h1>Motorcycles</h1><button className="btn btn-primary" onClick={() => setForm({})}><Plus size={18} />Add motorcycle</button></div>
      <input className="input" style={{ maxWidth: 360 }} placeholder="Search brand, model or category" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search motorcycles" />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <div className="skeleton" style={{ height: 300 }} /> : (
        <div className="card scroll-x"><table className="table"><thead><tr><th /><th>Motorcycle</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th /></tr></thead><tbody>
          {data.map((b) => (
            <tr key={b._id}>
              <td style={{ width: 70 }}><div className="thumb-sm" style={{ overflow: 'hidden' }}><BikeImage src={b.images?.[0]} alt="" /></div></td>
              <td><b>{b.brand} {b.model}</b><br /><span className="hint">{b.engineCC ? `${b.engineCC} cc` : 'Electric'}</span></td>
              <td>{b.category?.name}</td>
              <td>{formatINR(b.price)}</td>
              <td><input type="number" min="0" className="input" style={{ width: 84, height: 36 }} defaultValue={b.stock} aria-label={`Stock for ${b.model}`} onBlur={(e) => Number(e.target.value) !== b.stock && quick(b, { stock: Number(e.target.value) })} /></td>
              <td><button className="icon-btn" onClick={() => quick(b, { featured: !b.featured })} aria-label="Toggle featured" aria-pressed={b.featured}><Star size={18} fill={b.featured ? 'var(--accent)' : 'none'} color={b.featured ? 'var(--accent)' : 'currentColor'} /></button></td>
              <td><div className="row" style={{ gap: 4, flexWrap: 'nowrap' }}><button className="icon-btn" onClick={() => setForm(b)} aria-label={`Edit ${b.model}`}><Pencil size={17} /></button><button className="icon-btn" onClick={() => setDel(b)} aria-label={`Delete ${b.model}`}><Trash2 size={17} /></button></div></td>
            </tr>))}
          {data.length === 0 && <tr><td colSpan="7" className="muted">No motorcycles found.</td></tr>}</tbody></table></div>
      )}
      {form && <BikeForm bike={form._id ? form : null} cats={cats} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(); }} />}
      {del && <ConfirmModal title={`Delete ${del.brand} ${del.model}?`} busy={busy} onConfirm={remove} onClose={() => setDel(null)}>This removes the motorcycle from the website and from customers' wishlists. Past orders keep their record.</ConfirmModal>}
    </div>
  );
}
