import { useState, useEffect, useCallback } from 'react';
import * as api from '../api/stakeholdersApi.js';

export function useStakeholders(accountId) {
  const [stakeholders, setStakeholders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setStakeholders(await api.listStakeholders(accountId));
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    let active = true;
    api.listStakeholders(accountId)
      .then(data => { if (active) { setStakeholders(data); setLoading(false); } })
      .catch(e => { if (active) { setError(e.response?.data?.error || e.message); setLoading(false); } });
    return () => { active = false; };
  }, [accountId]);

  const createStakeholder = async (data) => {
    const record = await api.createStakeholder(data);
    setStakeholders((prev) => [...prev, record]);
    return record;
  };

  const updateStakeholder = async (id, data) => {
    const record = await api.updateStakeholder(id, data);
    setStakeholders((prev) => prev.map((s) => (s.id === id ? record : s)));
    return record;
  };

  const deleteStakeholder = async (id) => {
    await api.deleteStakeholder(id);
    setStakeholders((prev) => prev.filter((s) => s.id !== id));
  };

  return { stakeholders, loading, error, createStakeholder, updateStakeholder, deleteStakeholder, refetch: fetch };
}
