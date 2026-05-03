import { Router } from 'express';
import * as storage from '../services/storageService.js';

const router = Router();

router.get('/', (req, res, next) => {
  try {
    const { campaignId } = req.query;
    const all = campaignId
      ? storage.findWhere('uploads', (u) => u.campaignId === campaignId)
      : storage.readAll('uploads');
    res.json(all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (err) {
    next(err);
  }
});

export default router;
