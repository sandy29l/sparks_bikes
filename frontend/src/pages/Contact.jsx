import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle, Instagram, Facebook, Youtube, Twitter } from 'lucide-react';
import api, { errMsg } from '../services/api';
import usePageMeta from '../hooks/usePageMeta';
import { useShowroom } from '../hooks/useShared';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Field } from '../components/ui';
import { isValidEmail, isValidPhone } from '../utils/format';

export default function Contact() {
  usePageMeta('Contact the showroom', 'Visit, call or message the Sparks Bikes showroom. Find our address, opening hours and map.');
  const [sp] = useSearchParams();
  const s = useShowroom();
  const { user } = useAuth();
  const toast = useToast();
  const bikeName = sp.get('bike');
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', message: bikeName ? `Hi, I have a question about the ${bikeName}.` : '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [mapIdx, setMapIdx] = useState(0);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your name';
    if (!isValidEmail(f.email)) er.email = 'Enter a valid email';
    if (f.phone && !isValidPhone(f.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (f.message.trim().length < 10) er.message = 'Tell us a little more (at least 10 characters)';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try { await api.post('/enquiries', { ...f, subject: bikeName ? `Enquiry: ${bikeName}` : 'Contact form' }); toast.success('Message sent. We will reply soon.'); setF({ ...f, message: '' }); }
    catch (x) { toast.error(errMsg(x)); } finally { setBusy(false); }
  };

  const shop = s?.showrooms[mapIdx];
  const wa = s ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(bikeName ? `Hi, I would like to know more about the ${bikeName}.` : 'Hi, I would like to enquire about a motorcycle.')}` : '#';
  const soc = s?.social || {};

  return (
    <>
      <div className="page-head"><div className="container"><h1>Contact the showroom</h1><p>Walk in, call, or send a message. We usually reply within one working day.</p></div></div>
      <div className="container section-tight two-col" style={{ paddingBottom: 72, gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.1fr)' }}>
        <div className="stack">
          {s && <>
            <div className="card panel stack">
              <h3>Showrooms</h3>
              {s.showrooms.map((sh, i) => (
                <button key={sh.id} className={`choice ${mapIdx === i ? 'on' : ''}`} style={{ textAlign: 'left', width: '100%' }} onClick={() => setMapIdx(i)} aria-pressed={mapIdx === i}>
                  <MapPin size={18} style={{ flex: 'none', marginTop: 3 }} /><div><b>{sh.name}</b><br /><span className="muted">{sh.address}</span></div>
                </button>
              ))}
            </div>
            <div className="card panel stack">
              <div className="row"><Phone size={18} /><a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></div>
              <div className="row"><Mail size={18} /><a href={`mailto:${s.email}`}>{s.email}</a></div>
              <div className="row" style={{ alignItems: 'flex-start' }}><Clock size={18} style={{ marginTop: 3 }} /><div>{s.hours.map((h) => <div key={h.days}><b>{h.days}:</b> {h.time}</div>)}</div></div>
              <a className="btn btn-primary" href={wa} target="_blank" rel="noreferrer"><MessageCircle size={18} />Enquire on WhatsApp</a>
              <div className="socials" style={{ marginTop: 0 }}>
                <a href={soc.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a><a href={soc.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={17} /></a>
                <a href={soc.youtube} target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={17} /></a><a href={soc.x} target="_blank" rel="noreferrer" aria-label="X"><Twitter size={17} /></a>
              </div>
            </div>
          </>}
        </div>
        <div className="stack">
          <form className="card panel stack" onSubmit={submit} noValidate style={{ padding: 26 }}>
            <h3>Send us a message</h3>
            <div className="form-grid">
              <Field label="Full name" error={errors.name}><input className={`input ${errors.name ? 'invalid' : ''}`} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
              <Field label="Email" error={errors.email}><input type="email" className={`input ${errors.email ? 'invalid' : ''}`} value={f.email} onChange={set('email')} autoComplete="email" /></Field>
              <Field label="Phone (optional)" error={errors.phone} className="full"><input type="tel" className={`input ${errors.phone ? 'invalid' : ''}`} value={f.phone} onChange={set('phone')} autoComplete="tel" /></Field>
              <Field label="Message" error={errors.message} className="full"><textarea className={`textarea ${errors.message ? 'invalid' : ''}`} value={f.message} onChange={set('message')} /></Field>
            </div>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending...' : 'Send message'}</button>
          </form>
          {shop && <div className="card" style={{ overflow: 'hidden' }}>
            <iframe title={`Map of ${shop.name}`} src={`https://www.google.com/maps?q=${encodeURIComponent(shop.mapQuery)}&output=embed`} width="100%" height="320" style={{ border: 0, display: 'block' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>}
        </div>
      </div>
    </>
  );
}
