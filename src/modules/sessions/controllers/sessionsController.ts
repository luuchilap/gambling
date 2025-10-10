import { Request, Response, NextFunction } from 'express';
import { sessionsService } from '../services/sessionsService';
import { asyncHandler } from '../../../common/middleware/errorHandler';
import { authGuard } from '../../../common/guards/authGuard';

export class SessionsController {
  list = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const sessions = await sessionsService.listUserSessions(req.user!.id);
      res.status(200).json({ success: true, message: 'Active sessions', data: { sessions } });
    }),
  ];

  revoke = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const { sessionId } = req.params as { sessionId: string };
      const result = await sessionsService.revokeSession(req.user!.id, sessionId);
      res.status(200).json({ success: true, message: 'Session revoked', data: result });
    }),
  ];

  revokeAll = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const result = await sessionsService.revokeAll(req.user!.id);
      res.status(200).json({ success: true, message: 'All sessions revoked', data: result });
    }),
  ];

  get = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const { sessionId } = req.params as { sessionId: string };
      const session = await sessionsService.getSession(req.user!.id, sessionId);
      res.status(200).json({ success: true, message: 'Session details', data: { session } });
    }),
  ];
}

export const sessionsController = new SessionsController();
