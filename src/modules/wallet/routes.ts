import { Router } from 'express';
import { walletController } from './controllers/walletController';
import { 
  depositSchema, 
  withdrawalSchema, 
  transferSchema, 
  transactionHistorySchema 
} from './types';
import { validateBody, validateQuery } from '@/common/middleware/validation';

const router = Router();

/**
 * @route GET /api/v1/wallet/balance
 * @desc Get wallet balance
 * @access Private
 */
router.get('/balance', walletController.getBalance);

/**
 * @route POST /api/v1/wallet/deposit
 * @desc Deposit funds
 * @access Private
 */
router.post('/deposit', 
  validateBody(depositSchema),
  walletController.deposit
);

/**
 * @route POST /api/v1/wallet/withdraw
 * @desc Withdraw funds
 * @access Private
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
