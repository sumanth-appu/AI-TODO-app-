import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import * as projects from '../controllers/projects.controller.js';

const router = Router();
router.use(authenticate);
router.get('/',     projects.list);
router.post('/',    projects.create);
router.patch('/:id', projects.update);
router.delete('/:id', projects.remove);
export default router;
