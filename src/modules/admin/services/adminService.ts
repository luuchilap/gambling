import { PrismaClient } from '@prisma/client';
import logger from '../../../config/logger';
import { CustomError } from '../../../common/middleware/errorHandler';
import { AdjustWalletInput, ListUsersQuery, UpdateUserInput, ListTransactionsQuery, ListSessionsQuery } from '../types';

const prisma = new PrismaClient();

class AdminService {
  async getMetrics() {
    const [users, wallets, transactions, activeSessions] = await Promise.all([
      prisma.user.count(),
      prisma.wallet.count(),
      prisma.transaction.count(),
      prisma.session.count({ where: { isActive: true } }),
    ]);

    return {
      success: true,
      message: 'Metrics retrieved',
      data: { users, wallets, transactions, activeSessions },
    };
  }

  async listUsers(query: ListUsersQuery) {
    const { page = 1, limit = 20, role, status, search, isBlocked, startDate, endDate, sortBy = 'createdAt', sortDir = 'desc' } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (role) where.role = role;
    if (status) where.status = status;
    if (typeof isBlocked !== 'undefined') where.isBlocked = isBlocked;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    orderBy[sortBy] = sortDir;

    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit, orderBy }),
      prisma.user.count({ where }),
    ]);

    return {
      success: true,
      message: 'Users retrieved',
      data: {
        users,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      },
    };
  }

  async updateUser(userId: string, input: UpdateUserInput) {
    const data: any = {};
    if (typeof input.role !== 'undefined') data.role = input.role;
    if (typeof input.status !== 'undefined') data.status = input.status;
    if (typeof input.isBlocked !== 'undefined') data.isBlocked = input.isBlocked;

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, role: true, status: true, isBlocked: true },
    });

    return { success: true, message: 'User updated', data: { user: updated } };
  }

  async adjustWallet(input: AdjustWalletInput) {
    return prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId: input.userId } });
      if (!wallet) throw new CustomError('Wallet not found', 404);
      if (!wallet.isActive) throw new CustomError('Wallet inactive', 400);

      const before = Number(wallet.balance);
      const after = input.type === 'CREDIT' ? before + input.amount : before - input.amount;
      if (after < 0) throw new CustomError('Insufficient balance for debit', 400);

      await tx.wallet.update({ where: { userId: input.userId }, data: { balance: after } });

      const txRecord = await tx.transaction.create({
        data: {
          userId: input.userId,
          walletId: wallet.id,
          type: input.type === 'CREDIT' ? 'BONUS' : 'PENALTY',
          amount: input.amount,
          balanceBefore: before,
          balanceAfter: after,
          description: input.reason ?? null,
          status: 'COMPLETED',
          processedAt: new Date(),
          metadata: { admin: true, reason: input.reason, source: 'ADMIN_ADJUST' },
        },
      });

      logger.info('Admin wallet adjustment', { input });

      return {
        success: true,
        message: 'Wallet adjusted',
        data: {
          transaction: {
            id: txRecord.id,
            type: txRecord.type,
            amount: Number(txRecord.amount),
            balanceBefore: Number(txRecord.balanceBefore),
            balanceAfter: Number(txRecord.balanceAfter),
            description: txRecord.description,
            status: txRecord.status,
            createdAt: txRecord.createdAt,
          },
        },
      };
    });
  }

  async listTransactions(query: ListTransactionsQuery) {
    const { page = 1, limit = 20, type, status, userId, minAmount, maxAmount, startDate, endDate, sortBy = 'createdAt', sortDir = 'desc' } = query;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (type) where.type = type;
    if (status) where.status = status;
    if (userId) where.userId = userId;
    if (minAmount || maxAmount) {
      where.amount = {};
      if (minAmount) where.amount.gte = minAmount;
      if (maxAmount) where.amount.lte = maxAmount;
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const orderBy: any = {};
    orderBy[sortBy] = sortDir;

    const [list, total] = await Promise.all([
      prisma.transaction.findMany({ where, skip, take: limit, orderBy }),
      prisma.transaction.count({ where }),
    ]);
    return {
      success: true,
      message: 'Transactions retrieved',
      data: { transactions: list, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } },
    };
  }

  async listSessions(query: ListSessionsQuery) {
    const { page = 1, limit = 20, userId, isActive, startDate, endDate } = query;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (userId) where.userId = userId;
    if (typeof isActive !== 'undefined') where.isActive = isActive;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    const [sessions, total] = await Promise.all([
      prisma.session.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.session.count({ where }),
    ]);
    return {
      success: true,
      message: 'Sessions retrieved',
      data: { sessions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } },
    };
  }

  async revokeSession(sessionId: string) {
    const session = await prisma.session.update({ where: { id: sessionId }, data: { isActive: false } });
    return { success: true, message: 'Session revoked', data: { session } };
  }
}

export const adminService = new AdminService();


