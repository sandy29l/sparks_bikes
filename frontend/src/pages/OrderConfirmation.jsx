import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import { ErrorState, statusBadge } from '../components/ui';
import { formatINR, formatDateTime } from '../utils/format';

export default function OrderConfirmation() {
  usePageMeta('Order confirmation');
  const { id } = useParams();
  const { data: order, loading, error, reload } = useAsync(() => api.get(`/orders/${id}`).then((r) => r.data.order), [id]);
  if (error) return <div className="container"><ErrorState message={error} onRetry={reload} /></div>;
  if (loading) return <div className="container section"><div className="skeleton" style={{ height: 300 }} /></div>;
  return (
    <div className="container section" style={{ maxWidth: 720 }}>
      <div className="card panel stack" style={{ padding: 32 }}>
        <div style={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 8 }}>
          <CheckCircle2 size={54} color="var(--ok)" /><h1 style={{ fontSize: '2.6rem' }}>Order received</h1>
          <p className="muted">Order #{String(order._id).slice(-8).toUpperCase()} · {formatDateTime(order.createdAt)}</p>
          <div className="row">{statusBadge(order.status)}{statusBadge(order.paymentStatus)}</div>
        </div>
        {order.items.map((it, i) => <div key={i} className="row between"><span>{it.name}{it.variant ? ` · ${it.variant}` : ''}{it.color ? ` · ${it.color}` : ''} × {it.quantity}</span><b>{formatINR(it.price * it.quantity)}</b></div>)}
        <div className="row between" style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}><b>Total</b><b className="price">{formatINR(order.total)}</b></div>
        <p className="muted">{order.paymentMethod === 'showroom' ? 'Your bike is reserved. Pay at the showroom when you collect it. ' : 'Payment received. '}
          {order.deliveryType === 'pickup' ? `Pickup from ${order.showroom}.` : `Delivery to ${order.address?.line1}, ${order.address?.city}.`} The showroom will contact {order.customer.phone} to confirm the next steps.</p>
        <div className="row" style={{ justifyContent: 'center' }}><Link className="btn btn-primary" to="/profile?tab=orders">View my orders</Link><Link className="btn btn-outline" to="/bikes">Keep browsing</Link></div>
      </div>
    </div>
  );
}
