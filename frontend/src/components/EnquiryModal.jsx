import { useState } from 'react';
import { Modal, Field } from './ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { errMsg } from '../services/api';
import { isValidEmail, isValidPhone, bikeName } from '../utils/format';

export default function EnquiryModal({ bike, onClose }) {
  const { user } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', message: bike ? `Hi, I would like more information about the ${bikeName(bike)}.` : '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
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
    try {
      await api.post('/enquiries', { ...f, bike: bike?._id, subject: bike ? `Enquiry: ${bikeName(bike)}` : 'General enquiry' });
      toast.success('Enquiry sent. The showroom will get back to you soon.');
      onClose();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal title={bike ? `Enquire about ${bikeName(bike)}` : 'Send an enquiry'} onClose={onClose}>
      <form className="stack" onSubmit={submit} noValidate>
        <Field label="Full name" error={errors.name}><input className={`input ${errors.name ? 'invalid' : ''}`} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
        <div className="form-grid">
          <Field label="Email" error={errors.email}><input type="email" className={`input ${errors.email ? 'invalid' : ''}`} value={f.email} onChange={set('email')} autoComplete="email" /></Field>
          <Field label="Phone (optional)" error={errors.phone}><input type="tel" className={`input ${errors.phone ? 'invalid' : ''}`} value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="98765 43210" /></Field>
        </div>
        <Field label="Message" error={errors.message}><textarea className={`textarea ${errors.message ? 'invalid' : ''}`} value={f.message} onChange={set('message')} /></Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending...' : 'Send enquiry'}</button>
      </form>
    </Modal>
  );
}
