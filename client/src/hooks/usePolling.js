import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../api";

// fetcher must be defined outside the component (stable reference)
export default function usePolling(fetcher, intervalMs = 10000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setData(await fetcher());
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    load();
    const id = setInterval(load, intervalMs);
    return () => clearInterval(id); // stop polling when the page unmounts
  }, [load, intervalMs]);

  return { data, error, loading, reload: load };
}