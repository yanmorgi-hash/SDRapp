import { Router } from 'express';
import upload from '../middleware/upload.js';
import * as ctrl from '../controllers/icpController.js';

const router = Router();

router.post('/generate', upload.array('files', 100), ctrl.generate);
router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
