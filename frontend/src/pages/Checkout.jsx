import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Store, Truck, CreditCard, Banknote } from 'lucide-react';
import api, { errMsg } from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import useCartBikes from '../hooks/useCartBikes';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useShowroom } from '../hooks/useShared';
import { Field } from '../components/ui';
import { formatINR, unitPrice, isValidEmail, isValidPhone } from '../utils/format';
import { BRAND } from '../utils/constants';

const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
});

export default function Checkout() {
  usePageMeta('Checkout');
  const { user } = useAuth();
  const cart = useCart();
  const toast = useToast();
  const nav = useNavigate();
  const showroom = useShowroom();
  const { lines, subtotal, loading } = useCartBikes();
  const { data: pay } = useAsync(() => api.get('/orders/payment-config').then((r) => r.data), []);
  const [f, setF] = useState({ name: user.name, email: user.email, phone: user.phone || '' });
  const [delivery, setDelivery] = useState('pickup');
  const [pickup, setPickup] = useState('');
  const [addr, setAddr] = useState({ line1: '', city: '', state: '', pincode: '' });
  const [method, setMethod] = useState('showroom');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (showroom && !pickup) setPickup(showroom.showrooms[0].name); }, [showroom]); // eslint-disable-line

  if (!loading && lines.length === 0) return <Navigate to="/cart" replace />;

  const finish = (order) => { cart.clear(); nav(`/orders/${order._id}`, { replace: true }); };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your name';
    if (!isValidEmail(f.email)) er.email = 'Enter a valid email';
    if (!isValidPhone(f.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (delivery === 'delivery') {
      if (!addr.line1.trim()) er.line1 = 'Enter the street address';
      if (!addr.city.trim()) er.city = 'Enter the city';
      if (!addr.state.trim()) er.state = 'Enter the state';
      if (!/^\d{6}$/.test(addr.pincode)) er.pincode = 'Enter a 6-digit pincode';
    }
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const { data } = await api.post('/orders', {
        items: lines.map((l) => ({ bikeId: l.bikeId, quantity: l.quantity, color: l.color, variant: l.variant })),
        customer: f, deliveryType: delivery, address: addr, showroom: pickup, paymentMethod: method,
      });
      if (method !== 'razorpay') { toast.success('Order placed. The showroom will contact you to confirm.'); finish(data.order); return; }

      if (!(await loadRazorpay())) throw new Error('Could not load the Razorpay checkout. Check your internet connection.');
      const rz = new window.Razorpay({
        key: data.razorpay.keyId, amount: data.razorpay.amount, currency: data.razorpay.currency, order_id: data.razorpay.orderId,
        name: BRAND, description: `Order #${String(data.order._id).slice(-8).toUpperCase()}`,
        prefill: { name: f.name, email: f.email, contact: f.phone }, theme: { color: '#e03a14' },
        handler: async (resp) => {
          try { const v = await api.post(`/orders/${data.order._id}/verify`, resp); toast.success('Payment received. Order confirmed.'); finish(v.data.order); }
          catch (x) { toast.error(errMsg(x)); setBusy(false); }
        },
        modal: { ondismiss: () => { setBusy(false); toast.info('Payment not completed. Your order is saved as pending. Cancel it from your account, or place the order again.'); } },
      });
      rz.on('payment.failed', (r) => toast.error(r.error?.description || 'Payment failed. Please try again.'));
      rz.open();
    } catch (x) { toast.error(x.message && !x.response ? x.message : errMsg(x)); setBusy(false); }
  };

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setA = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  return (
    <>
      <div className="page-head"><div className="container"><h1>Checkout</h1><p>Review your details, choose how you want to receive the bike and how you want to pay.</p></div></div>
      <form className="container section-tight two-col" style={{ paddingBottom: 72 }} onSubmit={submit} noValidate>
        <div className="stack">
          <section className="card panel stack"><h3>Your details</h3>
            <div className="form-grid">
              <Field label="Full name" error={errors.name} className="full"><input className={`input ${errors.name ? 'invalid' : ''}`} value={f.name} onChange={set('name')} /></Field>
              <Field label="Email" error={errors.email}><input type="email" className={`input ${errors.email ? 'invalid' : ''}`} value={f.email} onChange={set('email')} /></Field>
              <Field label="Mobile" error={errors.phone}><input type="tel" className={`input ${errors.phone ? 'invalid' : ''}`} value={f.phone} onChange={set('phone')} /></Field>
            </div></section>

          <section className="card panel stack"><h3>Delivery or pickup</h3>
            <label className={`choice ${delivery === 'pickup' ? 'on' : ''}`}><input type="radio" name="d" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} /><div><b><Store size={16} style={{ display: 'inline', verticalAlign: '-3px' }} /> Showroom pickup</b><br /><span className="muted">Collect your bike from the showroom after paperwork.</span></div></label>
            <label className={`choice ${delivery === 'delivery' ? 'on' : ''}`}><input type="radio" name="d" checked={delivery === 'delivery'} onChange={() => setDelivery('delivery')} /><div><b><Truck size={16} style={{ display: 'inline', verticalAlign: '-3px' }} /> Home delivery</b><br /><span className="muted">The showroom will confirm delivery charges and date by phone.</span></div></label>
            {delivery === 'pickup' ? (
              <Field label="Pickup showroom"><select className="select" value={pickup} onChange={(e) => setPickup(e.target.value)}>{(showroom?.showrooms || []).map((s) => <option key={s.id} value={s.name}>{s.name}, {s.address}</option>)}</select></Field>
            ) : (
              <div className="form-grid">
                <Field label="Street address" error={errors.line1} className="full"><input className={`input ${errors.line1 ? 'invalid' : ''}`} value={addr.line1} onChange={setA('line1')} /></Field>
                <Field label="City" error={errors.city}><input className={`input ${errors.city ? 'invalid' : ''}`} value={addr.city} onChange={setA('city')} /></Field>
                <Field label="State" error={errors.state}><input className={`input ${errors.state ? 'invalid' : ''}`} value={addr.state} onChange={setA('state')} /></Field>
                <Field label="Pincode" error={errors.pincode}><input inputMode="numeric" maxLength={6} className={`input ${errors.pincode ? 'invalid' : ''}`} value={addr.pincode} onChange={setA('pincode')} /></Field>
              </div>
            )}
          </section>

          <section className="card panel stack"><h3>Payment</h3>
            <label className={`choice ${method === 'showroom' ? 'on' : ''}`}><input type="radio" name="p" checked={method === 'showroom'} onChange={() => setMethod('showroom')} /><div><b><Banknote size={16} style={{ display: 'inline', verticalAlign: '-3px' }} /> Pay at showroom</b><br /><span className="muted">Reserve the bike now and pay when you visit. No payment is taken online.</span></div></label>
            <label className={`choice ${method === 'razorpay' ? 'on' : ''}`} style={pay && !pay.razorpayEnabled ? { opacity: .6, cursor: 'not-allowed' } : undefined}>
              <input type="radio" name="p" disabled={!pay?.razorpayEnabled} checked={method === 'razorpay'} onChange={() => setMethod('razorpay')} />
              <div><b><CreditCard size={16} style={{ display: 'inline', verticalAlign: '-3px' }} /> Pay online with Razorpay</b><br />
                <span className="muted">{pay?.razorpayEnabled ? 'Cards, UPI and netbanking. This site is connected to Razorpay test mode, so use test credentials only.' : 'Not available: Razorpay keys have not been configured on the server.'}</span></div>
            </label>
          </section>
        </div>

        <aside className="card summary">
          <h3>Order summary</h3>
          {lines.map((l) => <div key={l.bikeId} className="line"><span>{l.bike.brand} {l.bike.model}{l.variant ? ` (${l.variant})` : ''} × {l.quantity}</span><b>{formatINR(unitPrice(l.bike, l.variant) * l.quantity)}</b></div>)}
          <div className="line total"><span>Total</span><b>{formatINR(subtotal)}</b></div>
          <button className="btn btn-primary btn-lg" disabled={busy || loading}>{busy ? 'Processing...' : method === 'razorpay' ? `Pay ${formatINR(subtotal)}` : 'Place order'}</button>
          <Link to="/cart" className="btn btn-ghost">Back to cart</Link>
        </aside>
      </form>
    </>
  );
}
