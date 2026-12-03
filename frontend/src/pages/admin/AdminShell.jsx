import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { LayoutDashboard, Bike, Tags, Percent, CalendarCheck, Users, MessageSquare, Package, LogOut, Menu, Sun, Moon, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Logo } from '../../components/Navbar';
import { Field } from '../../components/ui';
import usePageMeta from '../../hooks/usePageMeta';
import { errMsg } from '../../services/api';

const LINKS = [['/admin', 'Dashboard', LayoutDashboard, true], ['/admin/bikes', 'Motorcycles', Bike], ['/admin/categories', 'Categories', Tags], ['/admin/offers', 'Offers', Percent],
  ['/admin/bookings', 'Test rides', CalendarCheck], ['/admin/customers', 'Customers', Users], ['/admin/enquiries', 'Enquiries', MessageSquare], ['/admin/orders', 'Orders', Package]];

export function AdminLogin() {
  usePageMeta('Admin login');
  const { adminLogin, admin } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (admin) { setTimeout(() => nav('/admin', { replace: true }), 0); }
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await adminLogin(f.email, f.password); nav('/admin', { replace: true }); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="auth-wrap" style={{ minHeight: '100vh' }}>
      <form className="card auth-card" onSubmit={submit}>
        <Logo to="/admin/login" /><div><h1>Admin sign in</h1><p className="muted">Staff only. Customer accounts cannot sign in here.</p></div>
        {err && <div className="alert alert-error" role="alert">{err}</div>}
        <Field label="Email"><input type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="username" required /></Field>
        <Field label="Password"><input type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required /></Field>
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  );
}

export function AdminLayout() {
  const { admin, adminLogout } = useAuth();
  const { theme, toggle } = useTheme();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  return (
    <div className="admin">
      {open && <div className="drawer" style={{ zIndex: 84 }} onClick={() => setOpen(false)} />}
      <aside className={`admin-side ${open ? 'open' : ''}`}>
        <div style={{ padding: '4px 8px 16px' }}><Logo to="/admin" /></div>
        {LINKS.map(([to, label, Icon, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setOpen(false)}><Icon size={18} />{label}</NavLink>)}
        <div style={{ marginTop: 'auto', display: 'grid', gap: 4 }}>
          <Link to="/" target="_blank"><ExternalLink size={18} />View website</Link>
          <button className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} onClick={toggle}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button>
          <button className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} onClick={() => { adminLogout(); nav('/admin/login'); }}><LogOut size={18} />Sign out</button>
          <span className="hint" style={{ padding: '4px 12px' }}>{admin.email}</span>
        </div>
      </aside>
      <div>
        <div className="admin-top"><button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button><Logo to="/admin" /></div>
        <div className="admin-main"><Outlet /></div>
      </div>
    </div>
  );
}
