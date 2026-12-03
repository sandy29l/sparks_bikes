import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingCart, Sun, Moon, Menu, X, ChevronDown, User, LogOut, CalendarCheck, Package } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useCategories } from '../hooks/useShared';
import SearchOverlay from './SearchOverlay';
import { BRAND } from '../utils/constants';

export function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label={`${BRAND} home`}>
      <span className="logo-mark">
        <svg width="20" height="20" viewBox="0 0 64 64"><path d="M12 44 26 20h6l-8 14h10l6-14h6L34 44h-6l4-8H22l-4 8z" fill="#fff" /></svg>
      </span>
      {BRAND}
    </Link>
  );
}

function useOutside(ref, close) {
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && close();
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [ref, close]);
}

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const wish = useWishlist();
  const cart = useCart();
  const cmp = useCompare();
  const cats = useCategories();
  const nav = useNavigate();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const catRef = useRef(null);
  const userRef = useRef(null);
  useOutside(catRef, () => setCatOpen(false));
  useOutside(userRef, () => setUserOpen(false));
  useEffect(() => { setMenu(false); setCatOpen(false); setUserOpen(false); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const cls = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`;
  const out = () => { logout(); setUserOpen(false); nav('/'); };

  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <Logo />
          <nav className="nav-links" aria-label="Main">
            <NavLink to="/" end className={cls}>Home</NavLink>
            <NavLink to="/bikes" end className={cls}>All Bikes</NavLink>
            <div className="dropdown" ref={catRef}>
              <button className="nav-link" aria-expanded={catOpen} onClick={() => setCatOpen((o) => !o)}>Categories <ChevronDown size={15} /></button>
              {catOpen && (
                <div className="dropdown-menu">
                  {cats.map((c) => <Link key={c._id} to={`/bikes?category=${c.slug}`}>{c.name}</Link>)}
                  {cats.length === 0 && <span className="muted" style={{ padding: 10, display: 'block' }}>No categories yet</span>}
                </div>
              )}
            </div>
            <NavLink to="/compare" className={cls}>Compare Bikes{cmp.count > 0 && <span className="badge badge-accent">{cmp.count}</span>}</NavLink>
            <NavLink to="/test-ride" className={cls}>Test Ride</NavLink>
            <NavLink to="/about" className={cls}>About Us</NavLink>
            <NavLink to="/contact" className={cls}>Contact</NavLink>
          </nav>
          <div className="nav-actions">
            <button className="icon-btn" onClick={() => setSearch(true)} aria-label="Search (Ctrl K)"><Search size={20} /></button>
            <Link to="/wishlist" className="icon-btn" aria-label={`Wishlist, ${wish.count} saved`}><Heart size={20} />{wish.count > 0 && <span className="count">{wish.count}</span>}</Link>
            <Link to="/cart" className="icon-btn" aria-label={`Cart, ${cart.count} items`}><ShoppingCart size={20} />{cart.count > 0 && <span className="count">{cart.count}</span>}</Link>
            <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
            <div className="nav-auth" style={{ marginLeft: 8 }}>
              {user ? (
                <div className="dropdown" ref={userRef}>
                  <button className="btn btn-outline btn-sm" onClick={() => setUserOpen((o) => !o)} aria-expanded={userOpen}><User size={16} />{user.name.split(' ')[0]}<ChevronDown size={14} /></button>
                  {userOpen && (
                    <div className="dropdown-menu right">
                      <Link to="/profile"><User size={16} />My account</Link>
                      <Link to="/profile?tab=bookings"><CalendarCheck size={16} />Test rides</Link>
                      <Link to="/profile?tab=orders"><Package size={16} />Orders</Link>
                      <button onClick={out}><LogOut size={16} />Log out</button>
                    </div>
                  )}
                </div>
              ) : <Link to="/login" className="btn btn-primary btn-sm">Login / Register</Link>}
            </div>
            <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={22} /></button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="drawer" onMouseDown={(e) => e.target === e.currentTarget && setMenu(false)}>
          <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="row between" style={{ marginBottom: 8 }}><Logo /><button className="icon-btn" onClick={() => setMenu(false)} aria-label="Close menu"><X size={22} /></button></div>
            <Link to="/">Home</Link>
            <Link to="/bikes">All Bikes</Link>
            <div className="drawer-sub" style={{ display: 'grid' }}>{cats.map((c) => <Link key={c._id} to={`/bikes?category=${c.slug}`}>{c.name}</Link>)}</div>
            <Link to="/compare">Compare Bikes {cmp.count > 0 && `(${cmp.count})`}</Link>
            <Link to="/test-ride">Book a Test Ride</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
            {user ? (<><Link to="/profile">My account</Link><button className="btn btn-outline" onClick={() => { setMenu(false); out(); }}>Log out</button></>) : <Link to="/login" className="btn btn-primary" style={{ marginTop: 12, borderBottom: 0, color: 'var(--accent-ink)' }}>Login / Register</Link>}
          </div>
        </div>
      )}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </>
  );
}
