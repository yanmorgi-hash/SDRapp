import axios from 'axios';

const base = '/api/campaigns';

export const listCampaigns = () => axios.get(base).then((r) => r.data);
export const getCampaign = (id) => axios.get(`${base}/${id}`).then((r) => r.data);
export const createCampaign = (data) => axios.post(base, data).then((r) => r.data);
export const updateCampaign = (id, data) => axios.put(`${base}/${id}`, data).then((r) => r.data);
export const deleteCampaign = (id) => axios.delete(`${base}/${id}`).then((r) => r.data);
export const listUploads = (campaignId) =>
  axios.get('/api/uploads', { params: { campaignId } }).then((r) => r.data);
