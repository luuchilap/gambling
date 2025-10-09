import { Request, Response, NextFunction } from 'express';
import { usersService } from '../services/usersService';
import { updateProfileSchema, submitKycSchema } from '../types';
import { validateBody } from '../../../common/middleware/validation';
import { asyncHandler } from '../../../common/middleware/errorHandler';
import { authGuard } from '../../../common/guards/authGuard';

export class UsersController {
  getProfile = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const profile = await usersService.getProfile(req.user!.id);
      res.status(200).json({ success: true, message: 'Profile retrieved', data: { user: profile } });
    }),
  ];

  updateProfile = [
    authGuard,
    validateBody(updateProfileSchema),
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const updated = await usersService.updateProfile(req.user!.id, req.body);
      res.status(200).json({ success: true, message: 'Profile updated', data: { user: updated } });
    }),
  ];

  submitKyc = [
    authGuard,
    validateBody(submitKycSchema),
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await usersService.submitKyc(req.user!.id, req.body);
      res.status(200).json({ success: true, message: 'KYC submitted', data: { kyc: result } });
    }),
  ];
}

export const usersController = new UsersController();
