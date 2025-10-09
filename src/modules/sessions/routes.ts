import { Router } from 'express';
import { sessionsController } from './controllers/sessionsController';

const router = Router();

router.get('/', sessionsController.list);
router.delete('/:sessionId', sessionsController.revoke);
router.post('/revoke-all', sessionsController.revokeAll);

export default router;
