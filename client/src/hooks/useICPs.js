import { useState, useEffect, useCallback } from 'react';
import * as api from '../api/icpsApi.js';

export function useICPs(campaignId) {
  const [icps, setICPs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = campaignId ? { campaignId } : {};
      setICPs(await api.listICPs(params));
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    let active = true;
    api.listICPs(campaignId ? { campaignId } : {})
      .then(data => { if (active) { setICPs(data); setLoading(false); } })
      .catch(e => { if (active) { setError(e.response?.data?.error || e.message); setLoading(false); } });
    return () => { active = false; };
  }, [campaignId]);

  const createICP = async (data) => {
    const record = await api.createICP(data);
    setICPs((prev) => [...prev, record]);
    return record;
  };

  const updateICP = async (id, data) => {
    const record = await api.updateICP(id, data);
    setICPs((prev) => prev.map((icp) => (icp.id === id ? record : icp)));
    return record;
  };

  const deleteICP = async (id) => {
    await api.deleteICP(id);
    setICPs((prev) => prev.filter((icp) => icp.id !== id));
  };

  return { icps, loading, error, createICP, updateICP, deleteICP, refetch: fetch };
}
