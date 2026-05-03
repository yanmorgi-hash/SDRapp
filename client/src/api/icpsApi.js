import axios from 'axios';

const base = '/api/icps';

export const listICPs = (params = {}) => axios.get(base, { params }).then((r) => r.data);
export const getICP = (id) => axios.get(`${base}/${id}`).then((r) => r.data);
export const createICP = (data) => axios.post(base, data).then((r) => r.data);
export const updateICP = (id, data) => axios.put(`${base}/${id}`, data).then((r) => r.data);
export const deleteICP = (id) => axios.delete(`${base}/${id}`).then((r) => r.data);
export const generateICPs = (formData) =>
  axios.post(`${base}/generate`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
