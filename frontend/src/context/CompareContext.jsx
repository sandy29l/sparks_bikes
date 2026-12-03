import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from './ToastContext';

const Ctx = createContext(null);
export const useCompare = () => useContext(Ctx);
const KEY = 'mr_compare';
export const MAX_COMPARE = 3;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export function CompareProvider({ children }) {
  const toast = useToast();
  const [ids, setIds] = useState(read);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* ignore */ } }, [ids]);

  const toggle = useCallback((bike) => {
    if (ids.includes(bike._id)) { setIds(ids.filter((x) => x !== bike._id)); return; }
    if (ids.length >= MAX_COMPARE) { toast.error(`You can compare up to ${MAX_COMPARE} motorcycles. Remove one first.`); return; }
    setIds([...ids, bike._id]);
    toast.success(`${bike.brand} ${bike.model} added to compare`);
  }, [ids, toast]);

  const value = useMemo(() => ({
    ids, count: ids.length, has: (id) => ids.includes(id), toggle,
    remove: (id) => setIds((l) => l.filter((x) => x !== id)), clear: () => setIds([]),
  }), [ids, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
