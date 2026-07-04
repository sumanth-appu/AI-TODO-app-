import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import * as labels from '../controllers/labels.controller.js';

const router = Router();
router.use(authenticate);
router.get('/',      labels.list);
router.post('/',     labels.create);
router.patch('/:id', labels.update);
router.delete('/:id', labels.remove);
export default router;
