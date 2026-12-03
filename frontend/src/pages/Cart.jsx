import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Minus, Plus } from 'lucide-react';
import usePageMeta from '../hooks/usePageMeta';
import useCartBikes from '../hooks/useCartBikes';
import { useCart } from '../context/CartContext';
import BikeImage from '../components/BikeImage';
import { EmptyState } from '../components/ui';
import { formatINR, unitPrice } from '../utils/format';

export default function Cart() {
  usePageMeta('Your cart');
  const cart = useCart();
  const nav = useNavigate();
  const { lines, subtotal, loading } = useCartBikes();
  const problem = lines.some((l) => l.bike.stock < l.quantity);

  return (
    <>
      <div className="page-head"><div className="container"><h1>Your cart</h1><p>{cart.count} {cart.count === 1 ? 'item' : 'items'}</p></div></div>
      <div className="container section-tight" style={{ paddingBottom: 72 }}>
        {cart.items.length === 0 ? <EmptyState icon={ShoppingCart} title="Your cart is empty" action={<Link className="btn btn-primary" to="/bikes">Browse motorcycles</Link>}>Add a motorcycle to start your purchase.</EmptyState>
          : loading ? <div className="skeleton" style={{ height: 220 }} />
          : (
            <div className="two-col">
              <div className="stack">
                {lines.map((l) => (
                  <div key={l.bikeId} className="card list-item">
                    <Link to={`/bikes/${l.bike.slug}`} style={{ width: 130, aspectRatio: '4/3', borderRadius: 10, overflow: 'hidden', flex: 'none' }}><BikeImage src={l.bike.images?.[0]} alt="" /></Link>
                    <div style={{ flex: 1, minWidth: 220, display: 'grid', gap: 8 }}>
                      <div><small className="muted">{l.bike.brand}</small><br /><Link to={`/bikes/${l.bike.slug}`}><b style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>{l.bike.model}</b></Link></div>
                      <div className="row" style={{ gap: 8 }}>
                        {l.bike.variants?.length > 0 && <select className="select" style={{ height: 36, width: 'auto' }} value={l.variant || l.bike.variants[0].name} onChange={(e) => cart.setVariant(l.bikeId, e.target.value)} aria-label="Variant">
                          {l.bike.variants.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}</select>}
                        {l.bike.colors?.length > 0 && <select className="select" style={{ height: 36, width: 'auto' }} value={l.color || ''} onChange={(e) => cart.setColor(l.bikeId, e.target.value)} aria-label="Colour">
                          {l.bike.colors.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}</select>}
                      </div>
                      {l.bike.stock < l.quantity && <span className="field-error">{l.bike.stock === 0 ? 'Out of stock. Remove it to continue.' : `Only ${l.bike.stock} left. Reduce the quantity.`}</span>}
                    </div>
                    <div className="qty"><button onClick={() => cart.setQuantity(l.bikeId, l.quantity - 1)} aria-label="Decrease quantity"><Minus size={14} /></button><span>{l.quantity}</span><button onClick={() => cart.setQuantity(l.bikeId, l.quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button></div>
                    <b className="price" style={{ minWidth: 120, textAlign: 'right' }}>{formatINR(unitPrice(l.bike, l.variant) * l.quantity)}</b>
                    <button className="icon-btn" onClick={() => cart.remove(l.bikeId)} aria-label={`Remove ${l.bike.model}`}><Trash2 size={18} /></button>
                  </div>
                ))}
                {lines.length < cart.items.length && <div className="alert alert-info">Some motorcycles in your cart are no longer listed and were hidden.</div>}
              </div>
              <aside className="card summary">
                <h3>Order summary</h3>
                <div className="line"><span className="muted">Subtotal</span><b>{formatINR(subtotal)}</b></div>
                <div className="line"><span className="muted">Delivery</span><span>Calculated at checkout</span></div>
                <div className="line total"><span>Total</span><b>{formatINR(subtotal)}</b></div>
                <p className="hint">Ex-showroom prices. Registration, insurance and accessories are finalised with the showroom.</p>
                <button className="btn btn-primary btn-lg" disabled={problem || lines.length === 0} onClick={() => nav('/checkout')}>Proceed to checkout</button>
                <Link to="/bikes" className="btn btn-ghost">Continue browsing</Link>
              </aside>
            </div>
          )}
      </div>
    </>
  );
}
