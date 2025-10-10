import { Request, Response, NextFunction } from 'express';
import { slotsService } from '../services/slotsService';
import { slotsSpinSchema } from '../types';
import { validateBody } from '../../../common/middleware/validation';
import { asyncHandler } from '../../../common/middleware/errorHandler';
import { authGuard } from '../../../common/guards/authGuard';

export class CasinoController {
  /**
   * Spin slots
   */
  spinSlots = [
    authGuard,
    validateBody(slotsSpinSchema),
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await slotsService.spin(req.user!.id, req.body);
      res.status(200).json(result);
    }),
  ];

  /**
   * Get game history
   */
  getGameHistory = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await slotsService.getGameHistory(req.user!.id, req.query);
      res.status(200).json(result);
    }),
  ];

  /**
   * Get casino statistics
   */
  getStats = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await slotsService.getStats(req.user!.id);
      res.status(200).json(result);
    }),
  ];
}

export const casinoController = new CasinoController();
