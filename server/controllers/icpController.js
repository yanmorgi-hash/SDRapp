import fs from 'fs';
import * as storage from '../services/storageService.js';
import { extractText } from '../services/fileParserService.js';
import { generateICPs } from '../services/claudeService.js';

export async function list(req, res, next) {
  try {
    res.json(storage.readAll('icps'));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const icp = storage.findById('icps', req.params.id);
    if (!icp) return res.status(404).json({ error: 'ICP not found' });
    res.json(icp);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const { name, industry, companySize, geography, painPoints, rationale } = req.body;
    if (!name || !industry || !companySize) {
      return res.status(400).json({ error: 'name, industry, and companySize are required' });
    }
    const record = storage.create('icps', {
      name,
      industry,
      companySize,
      geography: geography || '',
      painPoints: Array.isArray(painPoints) ? painPoints : [],
      rationale: rationale || '',
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const updated = storage.update('icps', req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'ICP not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = storage.remove('icps', req.params.id);
    if (!deleted) return res.status(404).json({ error: 'ICP not found' });
    // Cascade delete personas
    const personas = storage.findWhere('personas', (p) => p.icpId === req.params.id);
    personas.forEach((p) => storage.remove('personas', p.id));
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function generate(req, res, next) {
  let filePath = null;
  try {
    let productText = '';
    if (req.file) {
      filePath = req.file.path;
      productText = await extractText(req.file.path, req.file.mimetype);
    } else if (req.body.text) {
      productText = req.body.text;
    }

    if (!productText || productText.trim().length < 50) {
      return res.status(400).json({ error: 'Please provide at least 50 characters of product description.' });
    }

    const drafts = await generateICPs(productText.trim());
    res.json({ drafts });
  } catch (err) {
    next(err);
  } finally {
    if (filePath) {
      try { fs.unlinkSync(filePath); } catch (_) {}
    }
  }
}
