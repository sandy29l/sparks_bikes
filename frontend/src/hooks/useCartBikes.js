import { useEffect, useState } from 'react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { unitPrice } from '../utils/format';

// Joins cart lines with live bike data (price, stock). Lines whose bike was deleted are dropped.
export default function useCartBikes() {
  const cart = useCart();
  const [bikes, setBikes] = useState({});
  const [loading, setLoading] = useState(cart.items.length > 0);
  const key = cart.items.map((i) => i.bikeId).join(',');

  useEffect(() => {
    if (!key) { setBikes({}); setLoading(false); return; }
    setLoading(true);
    api.get('/bikes/by-ids', { params: { ids: key } })
      .then((r) => setBikes(Object.fromEntries(r.data.bikes.map((b) => [b._id, b]))))
      .finally(() => setLoading(false));
  }, [key]);

  const lines = cart.items.filter((i) => bikes[i.bikeId]).map((i) => ({ ...i, bike: bikes[i.bikeId] }));
  const subtotal = lines.reduce((s, l) => s + unitPrice(l.bike, l.variant) * l.quantity, 0);
  return { lines, subtotal, loading };
}
