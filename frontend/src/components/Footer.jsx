import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Twitter, Phone, Mail, MapPin } from 'lucide-react';
import { Logo } from './Navbar';
import { useCategories, useShowroom } from '../hooks/useShared';
import { useToast } from '../context/ToastContext';
import api, { errMsg } from '../services/api';
import { isValidEmail } from '../utils/format';
import { BRAND } from '../utils/constants';

// Newsletter sign-ups are stored as enquiries so the showroom can follow up from the admin panel.
export function Newsletter({ onDark }) {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) { toast.error('Enter a valid email address'); return; }
    setBusy(true);
    try {
      await api.post('/enquiries', { name: 'Newsletter subscriber', email, subject: 'Newsletter subscription', message: 'Please add me to the newsletter.' });
      toast.success('You are subscribed. Watch your inbox for new arrivals and offers.');
      setEmail('');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form className="newsletter" onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor="nl-email">Email address</label>
      <input id="nl-email" className="input" type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className={`btn ${onDark ? 'btn-dark' : 'btn-primary'}`} disabled={busy}>{busy ? 'Subscribing...' : 'Subscribe'}</button>
    </form>
  );
}

export default function Footer() {
  const cats = useCategories();
  const s = useShowroom();
  const soc = s?.social || {};
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="muted" style={{ marginTop: 14, maxWidth: '38ch', fontSize: '.93rem' }}>
            {BRAND} is a multi-brand motorcycle showroom. Browse new bikes, compare specifications, book a test ride and buy with clear on-road pricing.
          </p>
          <div className="socials">
            <a href={soc.instagram || '#'} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a>
            <a href={soc.facebook || '#'} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={17} /></a>
            <a href={soc.youtube || '#'} target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={17} /></a>
            <a href={soc.x || '#'} target="_blank" rel="noreferrer" aria-label="X"><Twitter size={17} /></a>
          </div>
        </div>
        <div>
          <h4>Quick links</h4>
          <ul>
            <li><Link to="/bikes">All Bikes</Link></li><li><Link to="/compare">Compare Bikes</Link></li><li><Link to="/test-ride">Book a Test Ride</Link></li>
            <li><Link to="/wishlist">Wishlist</Link></li><li><Link to="/about">About Us</Link></li><li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4>Bike categories</h4>
          <ul>{cats.map((c) => <li key={c._id}><Link to={`/bikes?category=${c.slug}`}>{c.name}</Link></li>)}</ul>
        </div>
        <div>
          <h4>Customer support</h4>
          <ul>
            <li><Link to="/profile">My account</Link></li><li><Link to="/profile?tab=orders">Order history</Link></li>
            <li><Link to="/contact">Enquiries</Link></li><li><Link to="/privacy">Privacy policy</Link></li><li><Link to="/terms">Terms and conditions</Link></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            {s && <><li style={{ display: 'flex', gap: 8 }}><MapPin size={16} style={{ flex: 'none', marginTop: 4 }} />{s.showrooms[0].address}</li>
              <li style={{ display: 'flex', gap: 8 }}><Phone size={16} style={{ flex: 'none', marginTop: 4 }} /><a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></li>
              <li style={{ display: 'flex', gap: 8 }}><Mail size={16} style={{ flex: 'none', marginTop: 4 }} /><a href={`mailto:${s.email}`}>{s.email}</a></li></>}
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {BRAND}. All rights reserved.</span>
        <span>Prices are indicative. Final on-road price is confirmed by the showroom.</span>
      </div>
    </footer>
  );
}
