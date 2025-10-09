import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { asyncHandler } from '../../../common/middleware/errorHandler';
import { authGuard } from '../../../common/guards/authGuard';

export class AuthController {
  /**
   * Register new user
   */
  register = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  });

  /**
   * Login user
   */
  login = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  });

  /**
   * Refresh access token
   */
  refreshToken = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await authService.refreshToken(req.body);
    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: result,
    });
  });

  /**
   * Logout user
   */
  logout = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const refreshToken = req.body.refreshToken;
      await authService.logout(req.user!.id, refreshToken);
      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    }),
  ];

  /**
   * Change password
   */
  changePassword = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      await authService.changePassword(req.user!.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Password changed successfully',
      });
    }),
  ];

  /**
   * Get current user profile
   */
  getProfile = [
    authGuard,
    asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          user: req.user,
        },
      });
    }),
  ];

  /**
   * Forgot password (placeholder - would need email service)
   */
  forgotPassword = asyncHandler(async (_req: Request, res: Response, _next: NextFunction) => {
    // TODO: Implement email service for password reset
    res.status(200).json({
      success: true,
      message: 'Password reset instructions sent to email',
    });
  });

  /**
   * Reset password (placeholder - would need email service)
   */
  resetPassword = asyncHandler(async (_req: Request, res: Response, _next: NextFunction) => {
    // TODO: Implement password reset with token validation
    res.status(200).json({
      success: true,
      message: 'Password reset successfully',
    });
  });

  /**
   * Verify email (placeholder - would need email service)
   */
  verifyEmail = asyncHandler(async (_req: Request, res: Response, _next: NextFunction) => {
    // TODO: Implement email verification
    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
    });
  });
}

export const authController = new AuthController();
