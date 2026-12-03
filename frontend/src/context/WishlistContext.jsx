import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { errMsg } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const Ctx = createContext(null);
export const useWishlist = () => useContext(Ctx);
const KEY = 'mr_wishlist';
const readLocal = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

// Guests: localStorage. Signed-in customers: database (guest items are merged in at login).
export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState(readLocal);

  useEffect(() => {
    if (!user) { setIds(readLocal()); return; }
    const local = readLocal();
    (local.length ? api.post('/wishlist/merge', { ids: local }) : api.get('/wishlist'))
      .then((r) => { setIds(r.data.ids); localStorage.removeItem(KEY); })
      .catch(() => {});
  }, [user?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = useCallback(async (bike) => {
    const id = bike._id;
    const has = ids.includes(id);
    const next = has ? ids.filter((x) => x !== id) : [...ids, id];
    setIds(next);
    try {
      if (user) await (has ? api.delete(`/wishlist/${id}`) : api.post(`/wishlist/${id}`));
      else localStorage.setItem(KEY, JSON.stringify(next));
      toast.success(has ? `${bike.brand} ${bike.model} removed from wishlist` : `${bike.brand} ${bike.model} saved to wishlist`);
    } catch (e) {
      setIds(ids);
      toast.error(errMsg(e));
    }
  }, [ids, user, toast]);

  const value = useMemo(() => ({ ids, has: (id) => ids.includes(id), toggle, count: ids.length }), [ids, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
