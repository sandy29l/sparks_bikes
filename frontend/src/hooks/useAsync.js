import { useCallback, useEffect, useRef, useState } from 'react';
import { errMsg } from '../services/api';

// Runs an async loader on mount / when deps change. Exposes loading, error, data and reload().
export default function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const alive = useRef(true);
  const run = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return loader()
      .then((data) => alive.current && setState({ data, loading: false, error: '' }))
      .catch((e) => alive.current && setState({ data: null, loading: false, error: errMsg(e) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    alive.current = true;
    run();
    return () => { alive.current = false; };
  }, [run]);
  return { ...state, reload: run, setData: (data) => setState((s) => ({ ...s, data })) };
}
