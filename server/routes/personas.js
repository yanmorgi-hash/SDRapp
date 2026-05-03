import { Router } from 'express';
import * as ctrl from '../controllers/personaController.js';

const router = Router();

router.post('/generate', ctrl.generate);
router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
