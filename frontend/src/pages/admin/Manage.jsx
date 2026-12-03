import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useAsync from '../../hooks/useAsync';
import usePageMeta from '../../hooks/usePageMeta';
import { useToast } from '../../context/ToastContext';
import { resetCategoryCache } from '../../hooks/useShared';
import BikeImage from '../../components/BikeImage';
import { Modal, ConfirmModal, Field, ErrorState, EmptyState, statusBadge } from '../../components/ui';
import { formatINR, formatDate, formatDateTime, formatTime } from '../../utils/format';

const Wrap = ({ title, action, children }) => <div className="stack" style={{ gap: 20 }}><div className="row between"><h1>{title}</h1>{action}</div>{children}</div>;
const Load = ({ s, rows = 300, children }) => (s.error ? <ErrorState message={s.error} onRetry={s.reload} /> : s.loading && !s.data ? <div className="skeleton" style={{ height: rows }} /> : children);

/* ---------------- Categories ---------------- */
export function AdminCategories() {
  usePageMeta('Manage categories');
  const toast = useToast();
  const s = useAsync(() => api.get('/categories').then((r) => r.data.categories), []);
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [f, setF] = useState({});
  const open = (c) => { setF(c ? { name: c.name, description: c.description, image: c.image, order: c.order } : { name: '', description: '', image: '', order: 0 }); setEdit(c || {}); };
  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) { toast.error('Category name is required'); return; }
    try { await (edit._id ? api.put(`/admin/categories/${edit._id}`, f) : api.post('/admin/categories', f)); resetCategoryCache(); toast.success('Category saved'); setEdit(null); s.reload(); } catch (x) { toast.error(errMsg(x)); }
  };
  const remove = async () => { try { await api.delete(`/admin/categories/${del._id}`); resetCategoryCache(); toast.success('Category deleted'); s.reload(); } catch (x) { toast.error(errMsg(x)); } setDel(null); };
  return (
    <Wrap title="Categories" action={<button className="btn btn-primary" onClick={() => open(null)}><Plus size={18} />Add category</button>}>
      <Load s={s}>{s.data && <div className="card scroll-x"><table className="table"><thead><tr><th /><th>Name</th><th>Bikes</th><th>Order</th><th /></tr></thead><tbody>
        {s.data.map((c) => <tr key={c._id}><td style={{ width: 70 }}><div className="thumb-sm" style={{ overflow: 'hidden' }}><BikeImage src={c.image} alt="" /></div></td><td><b>{c.name}</b><br /><span className="hint">{c.description}</span></td><td>{c.bikeCount}</td><td>{c.order}</td>
          <td><div className="row" style={{ gap: 4, flexWrap: 'nowrap' }}><button className="icon-btn" onClick={() => open(c)} aria-label={`Edit ${c.name}`}><Pencil size={17} /></button><button className="icon-btn" onClick={() => setDel(c)} aria-label={`Delete ${c.name}`}><Trash2 size={17} /></button></div></td></tr>)}</tbody></table></div>}</Load>
      {edit && <Modal title={edit._id ? 'Edit category' : 'Add category'} onClose={() => setEdit(null)}><form className="stack" onSubmit={save} noValidate>
        <Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Short description"><input className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <Field label="Image URL"><input className="input" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} placeholder="https://..." /></Field>
        <Field label="Display order"><input type="number" className="input" value={f.order} onChange={(e) => setF({ ...f, order: Number(e.target.value) })} /></Field>
        <button className="btn btn-primary">Save category</button></form></Modal>}
      {del && <ConfirmModal title={`Delete ${del.name}?`} onConfirm={remove} onClose={() => setDel(null)}>A category with motorcycles in it cannot be deleted. Move those bikes first.</ConfirmModal>}
    </Wrap>
  );
}

/* ---------------- Offers ---------------- */
export function AdminOffers() {
  usePageMeta('Manage offers');
  const toast = useToast();
  const s = useAsync(() => api.get('/admin/bikes').then((r) => r.data.bikes), []);
  const [draft, setDraft] = useState({});
  const val = (b) => ({ active: b.offer?.active, discountPercent: b.offer?.discountPercent || 0, label: b.offer?.label || '', ...draft[b._id] });
  const patch = (b, p) => setDraft({ ...draft, [b._id]: { ...val(b), ...p } });
  const save = async (b) => {
    const o = val(b);
    if (o.active && !(o.discountPercent > 0 && o.discountPercent <= 90)) { toast.error('Enter a discount between 1 and 90 percent'); return; }
    try { await api.put(`/admin/bikes/${b._id}`, { offer: o }); toast.success(`Offer saved for ${b.brand} ${b.model}`); setDraft((d) => { const n = { ...d }; delete n[b._id]; return n; }); s.reload(); } catch (x) { toast.error(errMsg(x)); }
  };
  return (
    <Wrap title="Offers"><p className="muted">Turn on an offer and the discounted price shows on the website straight away, along with the "Special offers" section on the home page.</p>
      <Load s={s}>{s.data && <div className="card scroll-x"><table className="table"><thead><tr><th>Motorcycle</th><th>List price</th><th>Active</th><th>Discount %</th><th>Label</th><th>Offer price</th><th /></tr></thead><tbody>
        {s.data.map((b) => { const o = val(b); const price = o.active && o.discountPercent ? Math.round(b.price * (1 - o.discountPercent / 100)) : b.price; return (
          <tr key={b._id}><td><b>{b.brand} {b.model}</b></td><td>{formatINR(b.price)}</td>
            <td><input type="checkbox" style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} checked={!!o.active} onChange={(e) => patch(b, { active: e.target.checked })} aria-label="Offer active" /></td>
            <td><input type="number" min="0" max="90" className="input" style={{ width: 90, height: 36 }} value={o.discountPercent} onChange={(e) => patch(b, { discountPercent: Number(e.target.value) })} /></td>
            <td><input className="input" style={{ width: 170, height: 36 }} value={o.label} placeholder="Festive offer" onChange={(e) => patch(b, { label: e.target.value })} /></td>
            <td><b>{formatINR(price)}</b></td><td><button className="btn btn-primary btn-sm" disabled={!draft[b._id]} onClick={() => save(b)}>Save</button></td></tr>); })}</tbody></table></div>}</Load>
    </Wrap>
  );
}

/* ---------------- Bookings ---------------- */
export function AdminBookings() {
  usePageMeta('Test ride bookings');
  const toast = useToast();
  const [flt, setFlt] = useState({ date: '', bike: '', status: '' });
  const bikes = useAsync(() => api.get('/admin/bikes').then((r) => r.data.bikes), []);
  const s = useAsync(() => api.get('/admin/bookings', { params: flt }).then((r) => r.data.bookings), [flt.date, flt.bike, flt.status]);
  const [note, setNote] = useState(null);
  const set = async (b, status, adminNote) => { try { await api.patch(`/admin/bookings/${b._id}`, { status, adminNote }); toast.success(`Booking ${status || 'updated'}`); setNote(null); s.reload(); } catch (x) { toast.error(errMsg(x)); } };
  return (
    <Wrap title="Test ride bookings">
      <div className="row">
        <input type="date" className="input" style={{ width: 'auto' }} value={flt.date} onChange={(e) => setFlt({ ...flt, date: e.target.value })} aria-label="Filter by date" />
        <select className="select" style={{ width: 'auto' }} value={flt.bike} onChange={(e) => setFlt({ ...flt, bike: e.target.value })} aria-label="Filter by motorcycle"><option value="">All motorcycles</option>{(bikes.data || []).map((b) => <option key={b._id} value={b._id}>{b.brand} {b.model}</option>)}</select>
        <select className="select" style={{ width: 'auto' }} value={flt.status} onChange={(e) => setFlt({ ...flt, status: e.target.value })} aria-label="Filter by status"><option value="">All statuses</option>{['pending', 'approved', 'rejected', 'completed', 'cancelled'].map((x) => <option key={x}>{x}</option>)}</select>
        {(flt.date || flt.bike || flt.status) && <button className="btn btn-ghost btn-sm" onClick={() => setFlt({ date: '', bike: '', status: '' })}>Clear</button>}
      </div>
      <Load s={s}>{s.data && (s.data.length === 0 ? <EmptyState title="No bookings match">Try clearing the filters.</EmptyState> : <div className="card scroll-x"><table className="table"><thead><tr><th>Customer</th><th>Motorcycle</th><th>When</th><th>Showroom</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {s.data.map((b) => <tr key={b._id}><td><b>{b.name}</b><br /><span className="hint">{b.email}<br />{b.phone}</span></td><td>{b.bike ? `${b.bike.brand} ${b.bike.model}` : 'Removed'}{b.message && <><br /><span className="hint">"{b.message}"</span></>}</td>
          <td>{formatDate(b.date)}<br />{formatTime(b.time)}</td><td>{b.showroom}</td><td>{statusBadge(b.status)}{b.adminNote && <><br /><span className="hint">{b.adminNote}</span></>}</td>
          <td><div className="row" style={{ gap: 6 }}>
            {b.status === 'pending' && <><button className="btn btn-primary btn-sm" onClick={() => set(b, 'approved')}>Approve</button><button className="btn btn-danger btn-sm" onClick={() => setNote(b)}>Reject</button></>}
            {b.status === 'approved' && <button className="btn btn-outline btn-sm" onClick={() => set(b, 'completed')}>Mark completed</button>}
            <select className="select" style={{ height: 34, width: 'auto' }} value="" onChange={(e) => e.target.value && set(b, e.target.value)} aria-label="Change status"><option value="">Change...</option>{['pending', 'approved', 'rejected', 'completed', 'cancelled'].filter((x) => x !== b.status).map((x) => <option key={x}>{x}</option>)}</select>
          </div></td></tr>)}</tbody></table></div>)}</Load>
      {note && <Modal title={`Reject ${note.name}'s booking`} onClose={() => setNote(null)}><form className="stack" onSubmit={(e) => { e.preventDefault(); set(note, 'rejected', e.target.note.value); }}>
        <Field label="Note for the customer (optional)"><textarea name="note" className="textarea" placeholder="For example: that slot is full, please pick another day." /></Field><button className="btn btn-primary">Reject booking</button></form></Modal>}
    </Wrap>
  );
}

/* ---------------- Customers ---------------- */
export function AdminCustomers() {
  usePageMeta('Customers');
  const [q, setQ] = useState('');
  const s = useAsync(() => api.get('/admin/customers', { params: { q } }).then((r) => r.data.customers), [q]);
  const [open, setOpen] = useState(null);
  const d = useAsync(() => (open ? api.get(`/admin/customers/${open}`).then((r) => r.data) : Promise.resolve(null)), [open]);
  return (
    <Wrap title="Customers">
      <input className="input" style={{ maxWidth: 360 }} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
      <Load s={s}>{s.data && (s.data.length === 0 ? <EmptyState title="No customers found" /> : <div className="card scroll-x"><table className="table"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th /></tr></thead><tbody>
        {s.data.map((c) => <tr key={c._id}><td><b>{c.name}</b></td><td>{c.email}</td><td>{c.phone || '-'}</td><td>{formatDate(c.createdAt)}</td><td><button className="btn btn-outline btn-sm" onClick={() => setOpen(c._id)}>View</button></td></tr>)}</tbody></table></div>)}</Load>
      {open && <Modal wide title="Customer details" onClose={() => setOpen(null)}>{!d.data ? <div className="skeleton" style={{ height: 200 }} /> : <div className="stack">
        <div><h3>{d.data.customer.name}</h3><p className="muted">{d.data.customer.email} · {d.data.customer.phone || 'no phone'} · joined {formatDate(d.data.customer.createdAt)}</p></div>
        <div><b>Test ride history ({d.data.bookings.length})</b>{d.data.bookings.map((b) => <div key={b._id} className="row between" style={{ padding: '6px 0' }}><span>{b.bike ? `${b.bike.brand} ${b.bike.model}` : 'Removed'} · {formatDate(b.date)} {formatTime(b.time)}</span>{statusBadge(b.status)}</div>)}{!d.data.bookings.length && <p className="muted">None</p>}</div>
        <div><b>Orders ({d.data.orders.length})</b>{d.data.orders.map((o) => <div key={o._id} className="row between" style={{ padding: '6px 0' }}><span>#{String(o._id).slice(-8).toUpperCase()} · {formatINR(o.total)}</span>{statusBadge(o.status)}</div>)}{!d.data.orders.length && <p className="muted">None</p>}</div>
        <div><b>Enquiries ({d.data.enquiries.length})</b>{d.data.enquiries.map((e) => <div key={e._id} className="row between" style={{ padding: '6px 0' }}><span>{e.subject} · {formatDate(e.createdAt)}</span>{statusBadge(e.status)}</div>)}{!d.data.enquiries.length && <p className="muted">None</p>}</div>
        <div><b>Wishlist ({d.data.wishlist.length})</b><p className="muted">{d.data.wishlist.map((b) => `${b.brand} ${b.model}`).join(', ') || 'Empty'}</p></div></div>}</Modal>}
    </Wrap>
  );
}

/* ---------------- Enquiries ---------------- */
export function AdminEnquiries() {
  usePageMeta('Enquiries');
  const toast = useToast();
  const [status, setStatus] = useState('');
  const s = useAsync(() => api.get('/admin/enquiries', { params: { status } }).then((r) => r.data.enquiries), [status]);
  const [sel, setSel] = useState(null);
  const [reply, setReply] = useState('');
  const cur = sel && s.data?.find((e) => e._id === sel);
  const send = async (e) => { e.preventDefault(); try { await api.post(`/admin/enquiries/${sel}/reply`, { message: reply }); toast.success('Reply saved. It now shows in the customer account.'); setReply(''); s.reload(); } catch (x) { toast.error(errMsg(x)); } };
  const setSt = async (id, st) => { try { await api.patch(`/admin/enquiries/${id}`, { status: st }); s.reload(); } catch (x) { toast.error(errMsg(x)); } };
  return (
    <Wrap title="Enquiries">
      <select className="select" style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{['new', 'in-progress', 'resolved'].map((x) => <option key={x}>{x}</option>)}</select>
      <Load s={s}>{s.data && (s.data.length === 0 ? <EmptyState title="No enquiries" /> : <div className="card scroll-x"><table className="table"><thead><tr><th>From</th><th>Subject</th><th>Received</th><th>Status</th><th /></tr></thead><tbody>
        {s.data.map((e) => <tr key={e._id}><td><b>{e.name}</b><br /><span className="hint">{e.email}{e.phone && ` · ${e.phone}`}</span></td><td>{e.subject}</td><td>{formatDateTime(e.createdAt)}</td>
          <td><select className="select" style={{ height: 34, width: 'auto' }} value={e.status} onChange={(ev) => setSt(e._id, ev.target.value)} aria-label="Status">{['new', 'in-progress', 'resolved'].map((x) => <option key={x}>{x}</option>)}</select></td>
          <td><button className="btn btn-outline btn-sm" onClick={() => setSel(e._id)}>Open{e.replies.length > 0 && ` (${e.replies.length})`}</button></td></tr>)}</tbody></table></div>)}</Load>
      {cur && <Modal title={cur.subject} onClose={() => setSel(null)}><div className="stack">
        <div className="alert alert-info"><b>{cur.name}</b> <span className="hint">{cur.email} {cur.phone}</span><p style={{ marginTop: 6 }}>{cur.message}</p></div>
        {cur.replies.map((r, i) => <div key={i} className="alert alert-ok"><b>{r.by}</b> <span className="hint">{formatDateTime(r.at)}</span><p style={{ marginTop: 4 }}>{r.message}</p></div>)}
        <form className="stack" onSubmit={send}><Field label="Your reply" hint="Saved to the customer's account. Email delivery is not configured, so contact them directly if it is urgent."><textarea className="textarea" value={reply} onChange={(e) => setReply(e.target.value)} /></Field>
          <div className="row"><button className="btn btn-primary" disabled={!reply.trim()}>Send reply</button><a className="btn btn-outline" href={`mailto:${cur.email}?subject=${encodeURIComponent(`Re: ${cur.subject}`)}`}>Open in email</a></div></form></div></Modal>}
    </Wrap>
  );
}

/* ---------------- Orders ---------------- */
export function AdminOrders() {
  usePageMeta('Orders');
  const toast = useToast();
  const [status, setStatus] = useState('');
  const s = useAsync(() => api.get('/admin/orders', { params: { status } }).then((r) => r.data.orders), [status]);
  const upd = async (o, p) => { try { await api.patch(`/admin/orders/${o._id}`, p); toast.success('Order updated'); s.reload(); } catch (x) { toast.error(errMsg(x)); } };
  return (
    <Wrap title="Orders">
      <select className="select" style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{['placed', 'confirmed', 'ready', 'delivered', 'cancelled'].map((x) => <option key={x}>{x}</option>)}</select>
      <Load s={s}>{s.data && (s.data.length === 0 ? <EmptyState title="No orders yet" /> : <div className="card scroll-x"><table className="table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Fulfilment</th><th>Payment</th><th>Status</th></tr></thead><tbody>
        {s.data.map((o) => <tr key={o._id}><td><b>#{String(o._id).slice(-8).toUpperCase()}</b><br /><span className="hint">{formatDateTime(o.createdAt)}</span></td><td>{o.customer.name}<br /><span className="hint">{o.customer.email}<br />{o.customer.phone}</span></td>
          <td>{o.items.map((i, k) => <div key={k}>{i.name}{i.variant ? ` (${i.variant})` : ''} × {i.quantity}</div>)}</td><td><b>{formatINR(o.total)}</b></td>
          <td>{o.deliveryType === 'pickup' ? `Pickup: ${o.showroom}` : `Deliver: ${o.address?.line1}, ${o.address?.city} ${o.address?.pincode}`}</td>
          <td>{o.paymentMethod === 'razorpay' ? 'Razorpay' : 'At showroom'}<br /><select className="select" style={{ height: 32, width: 'auto' }} value={o.paymentStatus} onChange={(e) => upd(o, { paymentStatus: e.target.value })} aria-label="Payment status">{['pending', 'paid', 'failed'].map((x) => <option key={x}>{x}</option>)}</select></td>
          <td><select className="select" style={{ height: 34, width: 'auto' }} value={o.status} onChange={(e) => upd(o, { status: e.target.value })} aria-label="Order status">{['placed', 'confirmed', 'ready', 'delivered', 'cancelled'].map((x) => <option key={x}>{x}</option>)}</select></td></tr>)}</tbody></table></div>)}</Load>
    </Wrap>
  );
}
