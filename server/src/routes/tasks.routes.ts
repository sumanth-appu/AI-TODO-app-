import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import * as tasks from '../controllers/tasks.controller.js';

const router = Router();

router.use(authenticate);

router.get('/',               tasks.list);
router.post('/',              tasks.create);
router.patch('/reorder',      tasks.reorder);   // must precede /:id
router.get('/:id',            tasks.getOne);
router.patch('/:id',          tasks.update);
router.delete('/:id',         tasks.remove);
router.patch('/:id/complete', tasks.complete);
router.patch('/:id/status',   tasks.updateStatus);

export default router;
