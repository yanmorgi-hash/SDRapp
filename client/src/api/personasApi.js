import axios from 'axios';

const base = '/api/personas';

export const listPersonas = (icpId) =>
  axios.get(base, { params: icpId ? { icpId } : {} }).then((r) => r.data);
export const createPersona = (data) => axios.post(base, data).then((r) => r.data);
export const updatePersona = (id, data) => axios.put(`${base}/${id}`, data).then((r) => r.data);
export const deletePersona = (id) => axios.delete(`${base}/${id}`).then((r) => r.data);
export const generatePersonas = (icpId) =>
  axios.post(`${base}/generate`, { icpId }).then((r) => r.data);
