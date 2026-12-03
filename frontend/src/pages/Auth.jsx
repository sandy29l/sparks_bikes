import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import usePageMeta from '../hooks/usePageMeta';
import api, { errMsg } from '../services/api';
import { Field } from '../components/ui';
import { isValidEmail, isValidPhone } from '../utils/format';

function PasswordInput({ value, onChange, invalid, autoComplete, id }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input id={id} type={show ? 'text' : 'password'} className={`input ${invalid ? 'invalid' : ''}`} value={value} onChange={onChange} autoComplete={autoComplete} style={{ paddingRight: 46 }} />
      <button type="button" className="icon-btn" style={{ position: 'absolute', right: 2, top: 2, width: 42, height: 42 }} onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </div>
  );
}

export function Login() {
  usePageMeta('Log in');
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(f.email) || !f.password) { setErr('Enter your email and password'); return; }
    setBusy(true); setErr('');
    try { await login(f.email, f.password); nav(loc.state?.from || '/profile', { replace: true }); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="auth-wrap"><form className="card auth-card" onSubmit={submit} noValidate>
      <div><h1>Welcome back</h1><p className="muted">Log in to manage test rides, enquiries, orders and your saved bikes.</p></div>
      {err && <div className="alert alert-error" role="alert">{err}</div>}
      <Field label="Email"><input type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></Field>
      <Field label="Password"><PasswordInput value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></Field>
      <div className="row between"><span /><Link to="/forgot-password" className="muted" style={{ fontSize: '.88rem' }}>Forgot password?</Link></div>
      <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      <p className="muted" style={{ textAlign: 'center' }}>New here? <Link to="/register" state={loc.state} style={{ color: 'var(--accent)', fontWeight: 600 }}>Create an account</Link></p>
    </form></div>
  );
}

export function Register() {
  usePageMeta('Create account');
  const { register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your full name';
    if (!isValidEmail(f.email)) er.email = 'Enter a valid email';
    if (f.phone && !isValidPhone(f.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (f.password.length < 8) er.password = 'Use at least 8 characters';
    if (f.confirm !== f.password) er.confirm = 'Passwords do not match';
    setErrors(er); setErr('');
    if (Object.keys(er).length) return;
    setBusy(true);
    try { await register({ name: f.name, email: f.email, phone: f.phone, password: f.password }); toast.success('Account created. Welcome aboard!'); nav(loc.state?.from || '/profile', { replace: true }); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="auth-wrap"><form className="card auth-card" onSubmit={submit} noValidate>
      <div><h1>Create your account</h1><p className="muted">Save bikes across devices and track every booking and order.</p></div>
      {err && <div className="alert alert-error" role="alert">{err}</div>}
      <Field label="Full name" error={errors.name}><input className={`input ${errors.name ? 'invalid' : ''}`} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
      <Field label="Email" error={errors.email}><input type="email" className={`input ${errors.email ? 'invalid' : ''}`} value={f.email} onChange={set('email')} autoComplete="email" /></Field>
      <Field label="Mobile (optional)" error={errors.phone}><input type="tel" className={`input ${errors.phone ? 'invalid' : ''}`} value={f.phone} onChange={set('phone')} autoComplete="tel" /></Field>
      <Field label="Password" error={errors.password}><PasswordInput value={f.password} onChange={set('password')} invalid={errors.password} autoComplete="new-password" /></Field>
      <Field label="Confirm password" error={errors.confirm}><PasswordInput value={f.confirm} onChange={set('confirm')} invalid={errors.confirm} autoComplete="new-password" /></Field>
      <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      <p className="muted" style={{ textAlign: 'center' }}>Already registered? <Link to="/login" state={loc.state} style={{ color: 'var(--accent)', fontWeight: 600 }}>Log in</Link></p>
    </form></div>
  );
}

export function ForgotPassword() {
  usePageMeta('Forgot password');
  const [email, setEmail] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) { setErr('Enter a valid email'); return; }
    setBusy(true); setErr('');
    try { setRes((await api.post('/auth/forgot-password', { email })).data); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="auth-wrap"><form className="card auth-card" onSubmit={submit} noValidate>
      <div><h1>Reset password</h1><p className="muted">Enter your account email and we will generate a reset link.</p></div>
      {err && <div className="alert alert-error" role="alert">{err}</div>}
      {res && <div className="alert alert-ok" role="status">{res.message}</div>}
      {res?.devResetUrl && <div className="alert alert-info">Development mode (no email provider configured): <a href={res.devResetUrl} style={{ color: 'var(--accent)', fontWeight: 600, wordBreak: 'break-all' }}>open reset link</a></div>}
      <Field label="Email"><input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
      <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Sending...' : 'Send reset link'}</button>
      <p className="muted" style={{ textAlign: 'center' }}><Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Back to log in</Link></p>
    </form></div>
  );
}

export function ResetPassword() {
  usePageMeta('Choose a new password');
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) { setErr('Use at least 8 characters'); return; }
    if (pw !== confirm) { setErr('Passwords do not match'); return; }
    setBusy(true); setErr('');
    try { await resetPassword(token, pw); toast.success('Password updated. You are logged in.'); nav('/profile', { replace: true }); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="auth-wrap"><form className="card auth-card" onSubmit={submit} noValidate>
      <div><h1>New password</h1><p className="muted">Choose a password with at least 8 characters.</p></div>
      {err && <div className="alert alert-error" role="alert">{err}{/expired|invalid/.test(err) && <> <Link to="/forgot-password" style={{ textDecoration: 'underline' }}>Request a new link</Link></>}</div>}
      <Field label="New password"><PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></Field>
      <Field label="Confirm password"><PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></Field>
      <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Saving...' : 'Update password'}</button>
    </form></div>
  );
}
