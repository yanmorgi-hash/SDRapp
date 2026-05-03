import { useState, useEffect, useCallback } from 'react';
import * as api from '../api/campaignsApi.js';

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setCampaigns(await api.listCampaigns());
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.listCampaigns()
      .then(data => { if (active) { setCampaigns(data); setLoading(false); } })
      .catch(e => { if (active) { setError(e.response?.data?.error || e.message); setLoading(false); } });
    return () => { active = false; };
  }, []);

  const createCampaign = async (data) => {
    const record = await api.createCampaign(data);
    setCampaigns((prev) => [record, ...prev]);
    return record;
  };

  const updateCampaign = async (id, data) => {
    const record = await api.updateCampaign(id, data);
    setCampaigns((prev) => prev.map((c) => (c.id === id ? record : c)));
    return record;
  };

  const deleteCampaign = async (id) => {
    await api.deleteCampaign(id);
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };

  return { campaigns, loading, error, createCampaign, updateCampaign, deleteCampaign, refetch: fetch };
}
