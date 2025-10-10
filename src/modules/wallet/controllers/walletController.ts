import { Request, Response, NextFunction } from 'express';
import { walletService } from '../services/walletService';
import { 
  depositSchema, 
  withdrawalSchema, 
  transferSchema, 
  transactionHistorySchema 
} from '../types';
import { validateBody, validateQuery } from '../../../common/middleware/validation';
import { asyncHandler } from '../../../common/middleware/errorHandler';
import { authGuard } from '../../../common/guards/authGuard';

export class WalletController {
  /**
   * Get wallet balance
   */
  getBalance = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await walletService.getBalance(req.user!.id);
      res.status(200).json(result);
    }),
  ];

  /**
   * Deposit funds
   */
  deposit = [
    authGuard,
    validateBody(depositSchema),
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await walletService.deposit(req.user!.id, req.body);
      res.status(200).json(result);
    }),
  ];

  /**
   * Withdraw funds
   */
  withdraw = [
    authGuard,
    validateBody(withdrawalSchema),
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await walletService.withdraw(req.user!.id, req.body);
      res.status(200).json(result);
    }),
  ];

  /**
   * Transfer funds to another user
   */
  transfer = [
    authGuard,
    validateBody(transferSchema),
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await walletService.transfer(req.user!.id, req.body);
      res.status(200).json(result);
    }),
  ];

  /**
   * Get transaction history
   */
  getTransactionHistory = [
    authGuard,
    validateQuery(transactionHistorySchema),
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await walletService.getTransactionHistory(req.user!.id, req.query as any);
      res.status(200).json(result);
    }),
  ];
}

export const walletController = new WalletController();
