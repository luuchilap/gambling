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
    asyncHandler(async (_req: Request, res: Response, _next: NextFunction) => {
      // TODO: Implement game history retrieval
      res.status(200).json({
        success: true,
        message: 'Game history retrieved successfully',
        data: {
          games: [],
          pagination: {
            page: 1,
            limit: 20,
            total: 0,
            totalPages: 0,
          },
        },
      });
    }),
  ];
}

export const casinoController = new CasinoController();
