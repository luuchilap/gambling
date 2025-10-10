import { Router } from 'express';
import { walletController } from './controllers/walletController';
import { 
  depositSchema, 
  withdrawalSchema, 
  transferSchema, 
  transactionHistorySchema 
} from './types';
import { validateBody, validateQuery } from '../../common/middleware/validation';

const router = Router();

/**
 * @swagger
 * /api/v1/wallet/balance:
 *   get:
 *     summary: Get wallet balance
 *     description: Retrieve the current wallet balance and bonus balance
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Balance retrieved successfully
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
 *                   example: Balance retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     wallet:
 *                       $ref: '#/components/schemas/Wallet'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/balance', walletController.getBalance);

/**
 * @swagger
 * /api/v1/wallet/deposit:
 *   post:
 *     summary: Deposit funds
 *     description: Deposit funds into the user's wallet
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - paymentMethod
 *             properties:
 *               amount:
 *                 type: number
 *                 minimum: 0.01
 *                 maximum: 10000
 *                 example: 100.00
 *               currency:
 *                 type: string
 *                 default: USD
 *                 example: USD
 *               paymentMethod:
 *                 type: string
 *                 example: credit_card
 *     responses:
 *       200:
 *         description: Deposit successful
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
 *                   example: Deposit successful
 *                 data:
 *                   type: object
 *                   properties:
 *                     transaction:
 *                       $ref: '#/components/schemas/Transaction'
 *       400:
 *         description: Validation error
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
router.post('/deposit', 
  validateBody(depositSchema),
  walletController.deposit
);

/**
 * @swagger
 * /api/v1/wallet/withdraw:
 *   post:
 *     summary: Withdraw funds
 *     description: Withdraw funds from the user's wallet to a bank account
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - bankAccount
 *             properties:
 *               amount:
 *                 type: number
 *                 minimum: 0.01
 *                 maximum: 5000
 *                 example: 50.00
 *               currency:
 *                 type: string
 *                 default: USD
 *                 example: USD
 *               bankAccount:
 *                 type: string
 *                 example: ****1234
 *     responses:
 *       200:
 *         description: Withdrawal successful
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
 *                   example: Withdrawal successful
 *                 data:
 *                   type: object
 *                   properties:
 *                     transaction:
 *                       $ref: '#/components/schemas/Transaction'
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
router.post('/withdraw',
  validateBody(withdrawalSchema),
  walletController.withdraw
);

/**
 * @route POST /api/v1/wallet/transfer
 * @desc Transfer funds to another user
 * @access Private
 */
router.post('/transfer',
  validateBody(transferSchema),
  walletController.transfer
);

/**
 * @route GET /api/v1/wallet/transactions
 * @desc Get transaction history
 * @access Private
 */
router.get('/transactions',
  validateQuery(transactionHistorySchema),
  walletController.getTransactionHistory
);

export default router;
