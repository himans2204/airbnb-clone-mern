import { useEffect, useState } from 'react';
import api from '../services/api';

// Loads a list from the API. "loading" is true while the stored result is not for the current url.
export function useApiData(url, enabled = true) {
  const [state, setState] = useState({ url: null, data: [], error: '' });

  useEffect(() => {
    if (!enabled) return;

    let ignore = false;

    api
      .get(url)
      .then(({ data }) => {
        if (!ignore) setState({ url, data, error: '' });
      })
      .catch((err) => {
        if (!ignore) {
          setState({ url, data: [], error: err.response?.data?.message || 'Could not load this section.' });
        }
      });

    return () => {
      ignore = true;
    };
  }, [url, enabled]);

  function setData(update) {
    setState((current) => ({
      ...current,
      data: typeof update === 'function' ? update(current.data) : update,
    }));
  }

  return { data: state.data, error: state.error, loading: enabled && state.url !== url, setData };
}
