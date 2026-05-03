import { useState, useEffect, useCallback } from 'react';
import * as api from '../api/personasApi.js';

export function usePersonas(icpId) {
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setPersonas(await api.listPersonas(icpId));
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }, [icpId]);

  useEffect(() => {
    let active = true;
    api.listPersonas(icpId)
      .then(data => { if (active) { setPersonas(data); setLoading(false); } })
      .catch(e => { if (active) { setError(e.response?.data?.error || e.message); setLoading(false); } });
    return () => { active = false; };
  }, [icpId]);

  const createPersona = async (data) => {
    const record = await api.createPersona(data);
    setPersonas((prev) => [...prev, record]);
    return record;
  };

  const updatePersona = async (id, data) => {
    const record = await api.updatePersona(id, data);
    setPersonas((prev) => prev.map((p) => (p.id === id ? record : p)));
    return record;
  };

  const deletePersona = async (id) => {
    await api.deletePersona(id);
    setPersonas((prev) => prev.filter((p) => p.id !== id));
  };

  return { personas, loading, error, createPersona, updatePersona, deletePersona, refetch: fetch };
}
