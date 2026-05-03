import { Router } from 'express';
import * as ctrl from '../controllers/accountController.js';

const router = Router();

router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);
router.post('/:id/rescore', ctrl.rescore);

export default router;
