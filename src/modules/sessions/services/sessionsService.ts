import { PrismaClient } from '@prisma/client';
import redisClient from '../../../config/redis';
import { CustomError } from '../../../common/middleware/errorHandler';

const prisma = new PrismaClient();

export class SessionsService {
  async listUserSessions(userId: string) {
    const sessions = await prisma.session.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        token: true,
        refreshToken: true,
        deviceInfo: true,
        ipAddress: true,
        isActive: true,
        expiresAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return sessions.map(s => ({
      id: s.id,
      token: s.token,
      deviceInfo: s.deviceInfo,
      ipAddress: s.ipAddress,
      isActive: s.isActive,
      expiresAt: s.expiresAt,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }));
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session || session.userId !== userId) {
      throw new CustomError('Session not found', 404);
    }

    if (!session.isActive) return { revoked: false };

    await prisma.session.update({
      where: { id: sessionId },
      data: { isActive: false },
    });

    if (session.refreshToken) {
      await redisClient.del(`session:refresh:${session.refreshToken}`).catch(() => {});
    }

    return { revoked: true };
  }

  async revokeAll(userId: string) {
    const active = await prisma.session.findMany({ where: { userId, isActive: true } });

    await prisma.session.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });

    for (const s of active) {
      if (s.refreshToken) {
        await redisClient.del(`session:refresh:${s.refreshToken}`).catch(() => {});
      }
    }

    return { count: active.length };
  }

  async getSession(userId: string, sessionId: string) {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      select: {
        id: true,
        token: true,
        deviceInfo: true,
        ipAddress: true,
        isActive: true,
        expiresAt: true,
        createdAt: true,
        updatedAt: true,
        userId: true,
      },
    });

    if (!session || session.userId !== userId) {
      throw new CustomError('Session not found', 404);
    }

    // Remove userId from response
    const { userId: _, ...sessionData } = session;
    return sessionData;
  }
}

export const sessionsService = new SessionsService();
