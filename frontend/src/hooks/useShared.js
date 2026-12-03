import { useEffect, useState } from 'react';
import api from '../services/api';

// Small module-level caches so the navbar, footer and forms share one request.
let catPromise; let showroomPromise;
const useCached = (get, initial) => {
  const [data, setData] = useState(initial);
  useEffect(() => { let on = true; get().then((d) => on && setData(d)).catch(() => {}); return () => { on = false; }; }, []); // eslint-disable-line
  return data;
};
export const useCategories = () =>
  useCached(
    () =>
      api.get('/categories').then((r) => {
        const categories = r.data?.categories;

        if (!Array.isArray(categories)) {
          throw new Error('Invalid categories API response');
        }

        return categories;
      }),
    []
  );
export const useShowroom = () => useCached(() => (showroomPromise ||= api.get('/bookings/showrooms').then((r) => r.data)), null);
export const resetCategoryCache = () => { catPromise = undefined; };
