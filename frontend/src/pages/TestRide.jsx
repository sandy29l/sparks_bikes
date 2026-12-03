import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CalendarCheck } from 'lucide-react';
import api, { errMsg } from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import { useShowroom } from '../hooks/useShared';
import { Field } from '../components/ui';
import { isValidEmail, isValidPhone, todayISO, formatTime, formatDate } from '../utils/format';

export default function TestRide() {
  usePageMeta('Book a test ride', 'Book a free test ride at a Sparks Bikes showroom. Choose your motorcycle, date and time.');
  const [sp] = useSearchParams();
  const { user } = useAuth();
  const showroom = useShowroom();
  const { data: bikes } = useAsync(() => api.get('/bikes', { params: { limit: 48, sort: 'name' } }).then((r) => r.data.bikes), []);
  const [f, setF] = useState({ name: '', email: '', phone: '', bike: sp.get('bike') || '', date: '', time: '', showroom: '', message: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => { if (user) setF((x) => ({ ...x, name: x.name || user.name, email: x.email || user.email, phone: x.phone || user.phone || '' })); }, [user]);
  useEffect(() => { if (showroom && !f.showroom) setF((x) => ({ ...x, showroom: showroom.showrooms[0].name })); }, [showroom]); // eslint-disable-line
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const nowHM = new Date().toTimeString().slice(0, 5);
  const slotPassed = (t) => f.date === todayISO() && t <= nowHM;

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your full name';
    if (!isValidEmail(f.email)) er.email = 'Enter a valid email address';
    if (!isValidPhone(f.phone)) er.phone = 'Enter a valid 10-digit Indian mobile number';
    if (!f.bike) er.bike = 'Select a motorcycle';
    if (!f.date) er.date = 'Choose a date'; else if (f.date < todayISO()) er.date = 'Pick today or a future date';
    if (!f.time) er.time = 'Choose a time slot'; else if (slotPassed(f.time)) er.time = 'That slot has already passed today';
    if (!f.showroom) er.showroom = 'Select a showroom';
    setErrors(er); setAlert('');
    if (Object.keys(er).length) return;
    setBusy(true);
    try { setDone((await api.post('/bookings', f)).data.booking); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    catch (err) { setAlert(errMsg(err)); } finally { setBusy(false); }
  };

  if (done) return (
    <div className="container section" style={{ maxWidth: 640 }}>
      <div className="card panel stack" style={{ textAlign: 'center', justifyItems: 'center', padding: 40 }}>
        <CheckCircle2 size={56} color="var(--ok)" />
        <h1 style={{ fontSize: '2.6rem' }}>Test ride requested</h1>
        <p className="muted">We have received your request for the <b style={{ color: 'var(--text)' }}>{done.bike?.brand} {done.bike?.model}</b> on <b style={{ color: 'var(--text)' }}>{formatDate(done.date)} at {formatTime(done.time)}</b>, {done.showroom}. The showroom will confirm it shortly. Status: pending.</p>
        <div className="row"><Link className="btn btn-primary" to={user ? '/profile?tab=bookings' : '/bikes'}>{user ? 'View my bookings' : 'Keep browsing'}</Link><button className="btn btn-outline" onClick={() => { setDone(null); setF({ ...f, bike: '', date: '', time: '', message: '' }); }}>Book another</button></div>
        {!user && <p className="hint">Create an account with the same email to track your bookings.</p>}
      </div>
    </div>
  );

  return (
    <>
      <div className="page-head"><div className="container"><h1>Book a test ride</h1><p>Free, no obligation. Bring a valid driving licence and riding gear if you have it.</p></div></div>
      <div className="container section-tight" style={{ paddingBottom: 72, maxWidth: 820 }}>
        <form className="card panel stack" onSubmit={submit} noValidate style={{ padding: 28 }}>
          {alert && <div className="alert alert-error" role="alert">{alert}</div>}
          <div className="form-grid">
            <Field label="Full name" error={errors.name}><input className={`input ${errors.name ? 'invalid' : ''}`} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
            <Field label="Email" error={errors.email}><input type="email" className={`input ${errors.email ? 'invalid' : ''}`} value={f.email} onChange={set('email')} autoComplete="email" /></Field>
            <Field label="Phone number" error={errors.phone} hint="10-digit mobile, with or without +91"><input type="tel" className={`input ${errors.phone ? 'invalid' : ''}`} value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="98765 43210" /></Field>
            <Field label="Motorcycle" error={errors.bike}>
              <select className={`select ${errors.bike ? 'invalid' : ''}`} value={f.bike} onChange={set('bike')}><option value="">Select a motorcycle</option>{(bikes || []).map((b) => <option key={b._id} value={b._id}>{b.brand} {b.model}</option>)}</select></Field>
            <Field label="Preferred date" error={errors.date}><input type="date" min={todayISO()} className={`input ${errors.date ? 'invalid' : ''}`} value={f.date} onChange={set('date')} /></Field>
            <Field label="Preferred time" error={errors.time}>
              <select className={`select ${errors.time ? 'invalid' : ''}`} value={f.time} onChange={set('time')}><option value="">Select a slot</option>{(showroom?.slots || []).map((t) => <option key={t} value={t} disabled={slotPassed(t)}>{formatTime(t)}{slotPassed(t) ? ' (passed)' : ''}</option>)}</select></Field>
            <Field label="Showroom" error={errors.showroom} className="full">
              <select className={`select ${errors.showroom ? 'invalid' : ''}`} value={f.showroom} onChange={set('showroom')}>{(showroom?.showrooms || []).map((s) => <option key={s.id} value={s.name}>{s.name}, {s.address}</option>)}</select></Field>
            <Field label="Additional message (optional)" className="full"><textarea className="textarea" value={f.message} onChange={set('message')} maxLength={1000} placeholder="Riding experience, seat height concerns, anything we should prepare" /></Field>
          </div>
          <button className="btn btn-primary btn-lg" disabled={busy}><CalendarCheck size={18} />{busy ? 'Booking...' : 'Request test ride'}</button>
        </form>
      </div>
    </>
  );
}
