import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from './ToastContext';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = 'mr_cart';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

// The cart stores only ids, quantity and colour. Prices are always re-read from the server.
export function CartProvider({ children }) {
  const toast = useToast();
  const [items, setItems] = useState(read);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ } }, [items]);

  const add = useCallback((bike, { color = '', variant = '' } = {}) => {
    if (bike.stock < 1) { toast.error('This motorcycle is currently out of stock'); return; }
    setItems((l) => {
      const found = l.find((i) => i.bikeId === bike._id);
      if (found) return l.map((i) => (i.bikeId === bike._id ? { ...i, color: color || i.color, variant: variant || i.variant } : i));
      return [...l, { bikeId: bike._id, quantity: 1, color, variant }];
    });
    toast.success(`${bike.brand} ${bike.model} added to cart`);
  }, [toast]);

  const value = useMemo(() => ({
    items, count: items.reduce((s, i) => s + i.quantity, 0), add,
    has: (id) => items.some((i) => i.bikeId === id),
    setQuantity: (id, q) => setItems((l) => l.map((i) => (i.bikeId === id ? { ...i, quantity: Math.max(1, Math.min(5, q)) } : i))),
    setVariant: (id, variant) => setItems((l) => l.map((i) => (i.bikeId === id ? { ...i, variant } : i))),
    setColor: (id, color) => setItems((l) => l.map((i) => (i.bikeId === id ? { ...i, color } : i))),
    remove: (id) => setItems((l) => l.filter((i) => i.bikeId !== id)),
    clear: () => setItems([]),
  }), [items, add]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
