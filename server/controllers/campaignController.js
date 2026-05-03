import * as storage from '../services/storageService.js';

export async function list(req, res, next) {
  try {
    const all = storage.readAll('campaigns');
    res.json(all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const campaign = storage.findById('campaigns', req.params.id);
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
    res.json(campaign);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const { companyName, description } = req.body;
    if (!companyName) return res.status(400).json({ error: 'companyName is required' });
    const record = storage.create('campaigns', { companyName, description: description || '' });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const updated = storage.update('campaigns', req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Campaign not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = storage.remove('campaigns', req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Campaign not found' });
    // Cascade: delete ICPs (and their personas) for this campaign
    const icps = storage.findWhere('icps', (icp) => icp.campaignId === req.params.id);
    for (const icp of icps) {
      storage.findWhere('personas', (p) => p.icpId === icp.id).forEach((p) => storage.remove('personas', p.id));
      storage.remove('icps', icp.id);
    }
    // Delete uploads for this campaign
    storage.findWhere('uploads', (u) => u.campaignId === req.params.id).forEach((u) => storage.remove('uploads', u.id));
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
