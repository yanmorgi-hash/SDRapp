import * as storage from '../services/storageService.js';
import { generatePersonas } from '../services/claudeService.js';

export async function list(req, res, next) {
  try {
    const { icpId } = req.query;
    const all = icpId
      ? storage.findWhere('personas', (p) => p.icpId === icpId)
      : storage.readAll('personas');
    res.json(all);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const persona = storage.findById('personas', req.params.id);
    if (!persona) return res.status(404).json({ error: 'Persona not found' });
    res.json(persona);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const { icpId, title, seniority, responsibilities, goals, painPoints, channels } = req.body;
    if (!icpId || !title || !seniority) {
      return res.status(400).json({ error: 'icpId, title, and seniority are required' });
    }
    const record = storage.create('personas', {
      icpId,
      title,
      seniority,
      responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
      goals: Array.isArray(goals) ? goals : [],
      painPoints: Array.isArray(painPoints) ? painPoints : [],
      channels: Array.isArray(channels) ? channels : [],
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const updated = storage.update('personas', req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Persona not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = storage.remove('personas', req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Persona not found' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function generate(req, res, next) {
  try {
    const { icpId } = req.body;
    if (!icpId) return res.status(400).json({ error: 'icpId is required' });
    const icp = storage.findById('icps', icpId);
    if (!icp) return res.status(404).json({ error: 'ICP not found' });
    const drafts = await generatePersonas(icp);
    res.json({ drafts });
  } catch (err) {
    next(err);
  }
}
