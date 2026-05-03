import axios from 'axios';

const base = '/api/stakeholders';

export const listStakeholders = (accountId) =>
  axios.get(base, { params: accountId ? { accountId } : {} }).then((r) => r.data);
export const createStakeholder = (data) => axios.post(base, data).then((r) => r.data);
export const updateStakeholder = (id, data) => axios.put(`${base}/${id}`, data).then((r) => r.data);
export const deleteStakeholder = (id) => axios.delete(`${base}/${id}`).then((r) => r.data);
export const suggestRole = (jobTitle) =>
  axios.post(`${base}/suggest`, { jobTitle }).then((r) => r.data);
