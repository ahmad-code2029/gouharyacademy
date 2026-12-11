import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Small data-fetching hook.
 * @param {(opts: {signal: AbortSignal}) => Promise<any>} fetcher
 * @param {any[]} deps  re-fetch when these change
 */
export function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback((signal) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    return fetcherRef
      .current({ signal })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, loading: false, error });
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload: () => load() };
}
