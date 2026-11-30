import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params = {}) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      const query = { page: params.page || 1 };
      if (params.q) query.q = params.q;
      if (params.category) query.category = params.category;
      if (params.status) query.status = params.status;
      if (params.limit !== undefined) query.limit = params.limit;

      try {
        const res = await api.get('/products', {
          params: query,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setData(res.data.data);
          setTotal(res.data.total);
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Không thể tải danh sách');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [params.q, params.category, params.status, params.page, params.limit, reloadTick]);

  return { data, total, loading, error, refetch };
}
