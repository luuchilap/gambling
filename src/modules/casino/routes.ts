import { Router } from 'express';
import { casinoController } from './controllers/casinoController';
import { slotsSpinSchema } from './types';
import { validateBody } from '../../common/middleware/validation';

const router = Router();

/**
 * @swagger
 * /api/v1/casino/slots/spin:
 *   post:
 *     summary: Spin the slots
 *     description: Play a spin on the slot machine
 *     tags: [Casino]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - betAmount
 *               - lines
 *             properties:
 *               betAmount:
 *                 type: number
 *                 minimum: 0.01
 *                 maximum: 1000
 *                 example: 10.00
 *               lines:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 25
 *                 example: 20
 *     responses:
 *       200:
 *         description: Spin successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Spin successful
 *                 data:
 *                   type: object
 *                   properties:
 *                     session:
 *                       $ref: '#/components/schemas/GameSession'
 *                     result:
 *                       type: object
 *                       properties:
 *                         reels:
 *                           type: array
 *                           items:
 *                             type: array
 *                             items:
 *                               type: integer
 *                           example: [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
 *                         paylines:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               line:
 *                                 type: integer
 *                               symbols:
 *                                 type: array
 *                                 items:
 *                                   type: integer
 *                               payout:
 *                                 type: number
 *                         totalPayout:
 *                           type: number
 *                           example: 25.00
 *                         bonusFeatures:
 *                           type: object
 *                           properties:
 *                             freeSpins:
 *                               type: integer
 *                             multipliers:
 *                               type: array
 *                               items:
 *                                 type: number
 *       400:
 *         description: Validation error or insufficient balance
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/slots/spin',
  validateBody(slotsSpinSchema),
  casinoController.spinSlots
);

/**
 * @swagger
 * /api/v1/casino/history:
 *   get:
 *     summary: Get game history
 *     description: Retrieve the user's casino game history
 *     tags: [Casino]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: gameType
 *         schema:
 *           type: string
 *           enum: [SLOTS, BLACKJACK, ROULETTE]
 *         description: Filter by game type
 *     responses:
 *       200:
 *         description: Game history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Game history retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     sessions:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/GameSession'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/history', casinoController.getGameHistory);

/**
 * @swagger
 * /api/v1/casino/stats:
 *   get:
 *     summary: Get casino statistics
 *     description: Retrieve the user's casino game statistics
 *     tags: [Casino]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Casino statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Casino statistics retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     stats:
 *                       type: object
 *                       properties:
 *                         totalGames:
 *                           type: integer
 *                           example: 150
 *                         totalBet:
 *                           type: number
 *                           example: 2500.00
 *                         totalWin:
 *                           type: number
 *                           example: 2200.00
 *                         averageBet:
 *                           type: number
 *                           example: 16.67
 *                         averageWin:
 *                           type: number
 *                           example: 14.67
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/stats', casinoController.getStats);

export default router;
