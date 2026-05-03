import { useState, useEffect, useCallback } from 'react';
import * as api from '../api/accountsApi.js';

export function useAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setAccounts(await api.listAccounts());
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.listAccounts()
      .then(data => { if (active) { setAccounts(data); setLoading(false); } })
      .catch(e => { if (active) { setError(e.response?.data?.error || e.message); setLoading(false); } });
    return () => { active = false; };
  }, []);

  const createAccount = async (data) => {
    const record = await api.createAccount(data);
    setAccounts((prev) => [...prev, record]);
    return record;
  };

  const updateAccount = async (id, data) => {
    const record = await api.updateAccount(id, data);
    setAccounts((prev) => prev.map((a) => (a.id === id ? record : a)));
    return record;
  };

  const deleteAccount = async (id) => {
    await api.deleteAccount(id);
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  };

  const rescoreAccount = async (id) => {
    const record = await api.rescoreAccount(id);
    setAccounts((prev) => prev.map((a) => (a.id === id ? record : a)));
    return record;
  };

  return { accounts, loading, error, createAccount, updateAccount, deleteAccount, rescoreAccount, refetch: fetch };
}
