import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, CalendarCheck, MessageSquare, Heart, Package, LogOut } from 'lucide-react';
import api, { errMsg } from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import BikeImage from '../components/BikeImage';
import { EmptyState, ErrorState, Field, statusBadge, ConfirmModal } from '../components/ui';
import { formatINR, formatDate, formatDateTime, formatTime, isValidPhone } from '../utils/format';

const TABS = [['profile', 'Profile', User], ['bookings', 'Test rides', CalendarCheck], ['enquiries', 'Enquiries', MessageSquare], ['wishlist', 'Wishlist', Heart], ['orders', 'Orders', Package]];

function ProfileTab() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const save = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2) { setErrors({ name: 'Enter your name' }); return; }
    if (f.phone && !isValidPhone(f.phone)) { setErrors({ phone: 'Enter a valid 10-digit mobile number' }); return; }
    setErrors({});
    try { setUser((await api.put('/auth/profile', f)).data.user); toast.success('Profile updated'); } catch (x) { toast.error(errMsg(x)); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 8) { toast.error('New password must be at least 8 characters'); return; }
    try { await api.put('/auth/password', pw); toast.success('Password changed'); setPw({ currentPassword: '', newPassword: '' }); } catch (x) { toast.error(errMsg(x)); }
  };
  return (
    <div className="stack" style={{ maxWidth: 560 }}>
      <form className="card panel stack" onSubmit={save} noValidate>
        <h3>Your details</h3>
        <Field label="Full name" error={errors.name}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Email" hint="Email cannot be changed here."><input className="input" value={user.email} disabled /></Field>
        <Field label="Mobile" error={errors.phone}><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <button className="btn btn-primary">Save changes</button>
      </form>
      <form className="card panel stack" onSubmit={changePw}>
        <h3>Change password</h3>
        <Field label="Current password"><input type="password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" /></Field>
        <Field label="New password"><input type="password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" /></Field>
        <button className="btn btn-outline">Update password</button>
      </form>
    </div>
  );
}

function BookingsTab() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.get('/bookings/mine').then((r) => r.data.bookings), []);
  const [target, setTarget] = useState(null);
  const cancel = async () => { try { await api.patch(`/bookings/${target._id}/cancel`); toast.success('Booking cancelled'); setTarget(null); reload(); } catch (x) { toast.error(errMsg(x)); setTarget(null); } };
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="skeleton" style={{ height: 160 }} />;
  if (!data.length) return <EmptyState icon={CalendarCheck} title="No test rides yet" action={<Link className="btn btn-primary" to="/test-ride">Book a test ride</Link>}>Your booked and past test rides will appear here.</EmptyState>;
  return (
    <div className="stack">
      {data.map((b) => (
        <div key={b._id} className="card list-item">
          <div style={{ width: 110, aspectRatio: '4/3', borderRadius: 10, overflow: 'hidden' }}><BikeImage src={b.bike?.images?.[0]} alt="" /></div>
          <div style={{ flex: 1, minWidth: 200 }}><b>{b.bike ? `${b.bike.brand} ${b.bike.model}` : 'Motorcycle removed'}</b><br /><span className="muted">{formatDate(b.date)} at {formatTime(b.time)}<br />{b.showroom}</span>{b.adminNote && <p style={{ marginTop: 6, fontSize: '.9rem' }}>Showroom note: {b.adminNote}</p>}</div>
          {statusBadge(b.status)}
          {['pending', 'approved'].includes(b.status) && <button className="btn btn-outline btn-sm" onClick={() => setTarget(b)}>Cancel</button>}
        </div>
      ))}
      {target && <ConfirmModal title="Cancel this test ride?" confirmLabel="Cancel booking" onConfirm={cancel} onClose={() => setTarget(null)}>This frees up the slot. You can book another time whenever you like.</ConfirmModal>}
    </div>
  );
}

function EnquiriesTab() {
  const { data, loading, error, reload } = useAsync(() => api.get('/enquiries/mine').then((r) => r.data.enquiries), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="skeleton" style={{ height: 160 }} />;
  if (!data.length) return <EmptyState icon={MessageSquare} title="No enquiries yet" action={<Link className="btn btn-primary" to="/contact">Contact the showroom</Link>}>Questions you send to the showroom, and their replies, show up here.</EmptyState>;
  return (
    <div className="stack">{data.map((e) => (
      <div key={e._id} className="card panel stack">
        <div className="row between"><b>{e.subject}</b>{statusBadge(e.status)}</div>
        <p>{e.message}</p><span className="hint">Sent {formatDateTime(e.createdAt)}</span>
        {e.replies.map((r, i) => <div key={i} className="alert alert-info"><b>{r.by} replied</b> <span className="hint">{formatDateTime(r.at)}</span><p style={{ marginTop: 4 }}>{r.message}</p></div>)}
      </div>))}</div>
  );
}

function WishlistTab() {
  const wish = useWishlist();
  const key = wish.ids.join(',');
  const { data, loading } = useAsync(() => (key ? api.get('/bikes/by-ids', { params: { ids: key } }).then((r) => r.data.bikes) : Promise.resolve([])), [key]);
  if (!wish.count) return <EmptyState icon={Heart} title="No saved motorcycles" action={<Link className="btn btn-primary" to="/bikes">Explore bikes</Link>}>Tap the heart on a motorcycle to save it.</EmptyState>;
  if (loading && !data) return <div className="skeleton" style={{ height: 160 }} />;
  return (
    <div className="stack">{(data || []).filter((b) => wish.ids.includes(b._id)).map((b) => (
      <div key={b._id} className="card list-item">
        <Link to={`/bikes/${b.slug}`} style={{ width: 110, aspectRatio: '4/3', borderRadius: 10, overflow: 'hidden' }}><BikeImage src={b.images?.[0]} alt="" /></Link>
        <div style={{ flex: 1 }}><Link to={`/bikes/${b.slug}`}><b>{b.brand} {b.model}</b></Link><br /><span className="muted">{formatINR(b.finalPrice)}</span></div>
        <Link className="btn btn-primary btn-sm" to={`/bikes/${b.slug}`}>View details</Link>
        <button className="btn btn-outline btn-sm" onClick={() => wish.toggle(b)}>Remove</button>
      </div>))}</div>
  );
}

function OrdersTab() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.get('/orders/mine').then((r) => r.data.orders), []);
  const [target, setTarget] = useState(null);
  const cancel = async () => { try { await api.patch(`/orders/${target._id}/cancel`); toast.success('Order cancelled'); reload(); } catch (x) { toast.error(errMsg(x)); } setTarget(null); };
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="skeleton" style={{ height: 160 }} />;
  if (!data.length) return <EmptyState icon={Package} title="No orders yet" action={<Link className="btn btn-primary" to="/bikes">Browse motorcycles</Link>}>Orders you place online will be listed here.</EmptyState>;
  return (
    <div className="stack">{data.map((o) => (
      <div key={o._id} className="card panel stack">
        <div className="row between"><div><b>Order #{String(o._id).slice(-8).toUpperCase()}</b><br /><span className="hint">{formatDateTime(o.createdAt)}</span></div><div className="row">{statusBadge(o.status)}{statusBadge(o.paymentStatus)}</div></div>
        {o.items.map((it, i) => <div key={i} className="row between"><span>{it.name}{it.variant ? ` · ${it.variant}` : ''}{it.color ? ` · ${it.color}` : ''} × {it.quantity}</span><b>{formatINR(it.price * it.quantity)}</b></div>)}
        <div className="row between" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
          <span className="muted">{o.deliveryType === 'pickup' ? `Pickup: ${o.showroom}` : `Delivery: ${o.address?.city}`} · {o.paymentMethod === 'razorpay' ? 'Online payment' : 'Pay at showroom'}</span><b style={{ fontSize: '1.2rem' }}>{formatINR(o.total)}</b></div>
        {o.status === 'placed' && o.paymentStatus !== 'paid' && <div><button className="btn btn-outline btn-sm" onClick={() => setTarget(o)}>Cancel order</button></div>}
      </div>))}
      {target && <ConfirmModal title="Cancel this order?" confirmLabel="Cancel order" onConfirm={cancel} onClose={() => setTarget(null)}>The reserved motorcycle will be released back to stock.</ConfirmModal>}
    </div>
  );
}

export default function Profile() {
  usePageMeta('My account');
  const { user, logout } = useAuth();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const tab = TABS.some(([k]) => k === sp.get('tab')) ? sp.get('tab') : 'profile';
  const View = { profile: ProfileTab, bookings: BookingsTab, enquiries: EnquiriesTab, wishlist: WishlistTab, orders: OrdersTab }[tab];
  return (
    <>
      <div className="page-head"><div className="container row between"><div><h1>Hello, {user.name.split(' ')[0]}</h1><p>{user.email}</p></div><button className="btn btn-outline" onClick={() => { logout(); nav('/'); }}><LogOut size={16} />Log out</button></div></div>
      <div className="container section-tight" style={{ paddingBottom: 72 }}>
        <div className="tabs" role="tablist">{TABS.map(([k, label, Icon]) => <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setSp({ tab: k })}><Icon size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />{label}</button>)}</div>
        <View />
      </div>
    </>
  );
}
