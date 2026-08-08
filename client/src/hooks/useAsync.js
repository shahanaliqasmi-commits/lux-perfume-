import { useCallback, useState } from 'react';

export default function useAsync() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const run = useCallback(async (operation) => {
    setLoading(true);
    setError('');
    try { return await operation(); }
    catch (err) { setError(err.message || 'Something went wrong.'); throw err; }
    finally { setLoading(false); }
  }, []);
  return { loading, error, setError, run };
}
