import * as storage from '../services/storageService.js';
import { parseFile, fetchURL } from '../services/fileParserService.js';
import { generateICPs } from '../services/claudeService.js';

export async function list(req, res, next) {
  try {
    const { campaignId } = req.query;
    const all = campaignId
      ? storage.findWhere('icps', (icp) => icp.campaignId === campaignId)
      : storage.readAll('icps');
    res.json(all);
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
    const { name, industry, companySize, geography, painPoints, rationale, campaignId, productName, icpCampaignName } = req.body;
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
      campaignId: campaignId || null,
      productName: productName || '',
      icpCampaignName: icpCampaignName || '',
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
    const personas = storage.findWhere('personas', (p) => p.icpId === req.params.id);
    personas.forEach((p) => storage.remove('personas', p.id));
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function generate(req, res, next) {
  try {
    const { campaignId, productName, icpCampaignName, text, urls: rawUrls } = req.body;
    const files = req.files || [];

    let urls = [];
    try { urls = JSON.parse(rawUrls || '[]'); } catch (_) {}

    const textParts = [];
    const images = [];
    const savedUploads = [];

    // Parse uploaded files
    for (const file of files) {
      const parsed = await parseFile(file.path, file.mimetype, file.originalname);
      if (parsed.kind === 'text') {
        textParts.push(`--- File: ${file.originalname} ---\n${parsed.content}`);
      } else {
        images.push({ base64: parsed.base64, mediaType: parsed.mediaType });
      }
      // Save file record (don't delete — persistent)
      const uploadRecord = storage.create('uploads', {
        campaignId: campaignId || null,
        productName: productName || '',
        icpCampaignName: icpCampaignName || '',
        type: 'file',
        originalName: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
      });
      savedUploads.push(uploadRecord);
    }

    // Fetch URLs
    for (const url of urls) {
      if (!url.trim()) continue;
      const content = await fetchURL(url.trim());
      textParts.push(`--- URL: ${url} ---\n${content}`);
      const uploadRecord = storage.create('uploads', {
        campaignId: campaignId || null,
        productName: productName || '',
        icpCampaignName: icpCampaignName || '',
        type: 'url',
        url: url.trim(),
      });
      savedUploads.push(uploadRecord);
    }

    // Include plain text
    if (text && text.trim()) {
      textParts.push(`--- Additional context ---\n${text.trim()}`);
    }

    const textContent = textParts.join('\n\n');

    if (!textContent && images.length === 0) {
      return res.status(400).json({ error: 'Please provide at least one file, URL, or text description.' });
    }

    const drafts = await generateICPs({ textContent, images });
    res.json({ drafts, savedUploads });
  } catch (err) {
    next(err);
  }
}
