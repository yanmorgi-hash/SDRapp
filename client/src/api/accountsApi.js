import axios from 'axios';

const base = '/api/accounts';

export const listAccounts = () => axios.get(base).then((r) => r.data);
export const getAccount = (id) => axios.get(`${base}/${id}`).then((r) => r.data);
export const createAccount = (data) => axios.post(base, data).then((r) => r.data);
export const updateAccount = (id, data) => axios.put(`${base}/${id}`, data).then((r) => r.data);
export const deleteAccount = (id) => axios.delete(`${base}/${id}`).then((r) => r.data);
export const rescoreAccount = (id) => axios.post(`${base}/${id}/rescore`).then((r) => r.data);
