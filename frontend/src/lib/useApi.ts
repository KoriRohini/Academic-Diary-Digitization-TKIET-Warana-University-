import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './auth';

/** GET a path from the backend. Optional refreshMs re-fetches silently (live data). */
export function useApi<T>(path: string | null, refreshMs = 0) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(!!path);
  const [error, setError] = useState('');
  const hasData = useRef(false);

  const load = useCallback(async () => {
    if (!path) return;
    if (!hasData.current) setLoading(true);
    try {
      const res = await api<T>(path);
      setData(res);
      hasData.current = true;
      setError('');
    } catch (e: any) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    load();
    if (!refreshMs) return;
    const t = setInterval(load, refreshMs);
    return () => clearInterval(t);
  }, [load, refreshMs]);

  return { data, loading, error, reload: load, setData };
}