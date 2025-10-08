import { Router } from 'express';
import { casinoController } from './controllers/casinoController';
import { slotsSpinSchema } from './types';
import { validateBody } from '@/common/middleware/validation';

const router = Router();

/**
 * @route POST /api/v1/casino/slots/spin
 * @desc Spin the slots
 * @access Private
 */
router.post('/slots/spin',
  validateBody(slotsSpinSchema),
  casinoController.spinSlots
);

/**
 * @route GET /api/v1/casino/history
 * @desc Get game history
 * @access Private
 */
router.get('/history', casinoController.getGameHistory);

export default router;
