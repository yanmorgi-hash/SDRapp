import * as storage from '../services/storageService.js';
import { scoreAccountFit } from '../services/claudeService.js';

async function applyFitScore(accountData) {
  const { icpIds } = accountData;
  if (!icpIds || icpIds.length === 0) {
    return { fitScore: null, fitRationale: null };
  }
  const icps = icpIds.map((id) => storage.findById('icps', id)).filter(Boolean);
  if (icps.length === 0) return { fitScore: null, fitRationale: null };
  return scoreAccountFit(accountData, icps);
}

export async function list(req, res, next) {
  try {
    res.json(storage.readAll('accounts'));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const account = storage.findById('accounts', req.params.id);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    res.json(account);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const { companyName, industry, companySize, geography, notes, icpIds } = req.body;
    if (!companyName || !industry || !companySize) {
      return res.status(400).json({ error: 'companyName, industry, and companySize are required' });
    }
    const accountData = {
      companyName,
      industry,
      companySize,
      geography: geography || '',
      notes: notes || '',
      icpIds: Array.isArray(icpIds) ? icpIds : [],
      fitScore: null,
      fitRationale: null,
    };
    const scoring = await applyFitScore(accountData);
    const record = storage.create('accounts', { ...accountData, ...scoring });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const existing = storage.findById('accounts', req.params.id);
    if (!existing) return res.status(404).json({ error: 'Account not found' });
    const merged = { ...existing, ...req.body };
    const scoring = await applyFitScore(merged);
    const updated = storage.update('accounts', req.params.id, { ...req.body, ...scoring });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = storage.remove('accounts', req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Account not found' });
    // Cascade delete stakeholders
    const stakeholders = storage.findWhere('stakeholders', (s) => s.accountId === req.params.id);
    stakeholders.forEach((s) => storage.remove('stakeholders', s.id));
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function rescore(req, res, next) {
  try {
    const account = storage.findById('accounts', req.params.id);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    const scoring = await applyFitScore(account);
    const updated = storage.update('accounts', req.params.id, scoring);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}
