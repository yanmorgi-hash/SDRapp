import { Router } from 'express';
import * as ctrl from '../controllers/stakeholderController.js';

const router = Router();

router.post('/suggest', ctrl.suggest);
router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
