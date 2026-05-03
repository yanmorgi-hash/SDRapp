import * as storage from '../services/storageService.js';
import { suggestStakeholderRole } from '../services/claudeService.js';

export async function list(req, res, next) {
  try {
    const { accountId } = req.query;
    const all = accountId
      ? storage.findWhere('stakeholders', (s) => s.accountId === accountId)
      : storage.readAll('stakeholders');
    res.json(all);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const stakeholder = storage.findById('stakeholders', req.params.id);
    if (!stakeholder) return res.status(404).json({ error: 'Stakeholder not found' });
    res.json(stakeholder);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const { accountId, fullName, jobTitle, roleType, aiSuggestedPainPoints } = req.body;
    if (!accountId || !fullName || !jobTitle || !roleType) {
      return res.status(400).json({ error: 'accountId, fullName, jobTitle, and roleType are required' });
    }
    const record = storage.create('stakeholders', {
      accountId,
      fullName,
      jobTitle,
      roleType,
      aiSuggestedPainPoints: Array.isArray(aiSuggestedPainPoints) ? aiSuggestedPainPoints : [],
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const updated = storage.update('stakeholders', req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Stakeholder not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = storage.remove('stakeholders', req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Stakeholder not found' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function suggest(req, res, next) {
  try {
    const { jobTitle } = req.body;
    if (!jobTitle) return res.status(400).json({ error: 'jobTitle is required' });
    const personas = storage.readAll('personas');
    const suggestion = await suggestStakeholderRole(jobTitle, personas);
    res.json(suggestion);
  } catch (err) {
    next(err);
  }
}
