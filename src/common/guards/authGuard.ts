import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { env } from '../../config/environment';
import { CustomError } from '../middleware/errorHandler';
import { JwtPayload } from '../../modules/auth/types';

const prisma = new PrismaClient();

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        status: string;
        isBlocked: boolean;
      };
    }
  }
}

/**
 * Authentication guard middleware
 */
export const authGuard = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new CustomError('Access token is required', 401);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify JWT token
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        isBlocked: true,
      },
    });

    if (!user) {
      throw new CustomError('User not found', 401);
    }

    if (user.isBlocked || user.status === 'BANNED') {
      throw new CustomError('Account is blocked', 403);
    }

    // Check if session is still active
    const session = await prisma.session.findFirst({
      where: {
        userId: user.id,
        isActive: true,
        expiresAt: { gt: new Date() },
      },
    });

    if (!session) {
      throw new CustomError('Session expired', 401);
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new CustomError('Invalid token', 401));
    } else {
      next(error);
    }
  }
};

/**
 * Role-based authorization guard
 */
export const roleGuard = (allowedRoles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new CustomError('Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new CustomError('Insufficient permissions', 403);
    }

    next();
  };
};

/**
 * Admin guard
 */
export const adminGuard = roleGuard(['ADMIN']);

/**
 * Operator or Admin guard
 */
export const operatorGuard = roleGuard(['ADMIN', 'OPERATOR']);

/**
 * Player guard (any authenticated user)
 */
export const playerGuard = roleGuard(['ADMIN', 'OPERATOR', 'PLAYER']);
