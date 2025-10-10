import { Request, Response, NextFunction } from 'express';
import { adminService } from '../services/adminService';
import { asyncHandler } from '../../../common/middleware/errorHandler';

class AdminController {
  getMetrics = asyncHandler(async (_req: Request, res: Response, _next: NextFunction) => {
    const result = await adminService.getMetrics();
    res.status(200).json(result);
  });

  listUsers = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await adminService.listUsers(req.query as any);
    res.status(200).json(result);
  });

  updateUser = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const userId = req.params['userId'] as string;
    const result = await adminService.updateUser(userId, req.body);
    res.status(200).json(result);
  });

  adjustWallet = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await adminService.adjustWallet(req.body);
    res.status(200).json(result);
  });

  listTransactions = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await adminService.listTransactions(req.query as any);
    res.status(200).json(result);
  });

  listSessions = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await adminService.listSessions(req.query as any);
    res.status(200).json(result);
  });

  revokeSession = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const sessionId = req.params['sessionId'] as string;
    const result = await adminService.revokeSession(sessionId);
    res.status(200).json(result);
  });
}

export const adminController = new AdminController();


