import { z } from 'zod';

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  role: z.enum(['ADMIN', 'OPERATOR', 'PLAYER']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED']).optional(),
  search: z.string().optional(),
  isBlocked: z.coerce.boolean().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortBy: z.enum(['createdAt', 'email', 'lastLoginAt']).default('createdAt').optional(),
  sortDir: z.enum(['asc', 'desc']).default('desc').optional(),
});

export const updateUserSchema = z.object({
  role: z.enum(['ADMIN', 'OPERATOR', 'PLAYER']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED']).optional(),
  isBlocked: z.boolean().optional(),
});

export const adjustWalletSchema = z.object({
  userId: z.string().min(1),
  type: z.enum(['CREDIT', 'DEBIT']),
  amount: z.number().positive(),
  reason: z.string().optional(),
  currency: z.string().default('USD').optional(),
});

export const listTransactionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  userId: z.string().optional(),
  type: z.enum(['DEPOSIT', 'WITHDRAWAL', 'BET', 'WIN', 'REFUND', 'BONUS', 'PENALTY']).optional(),
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
  minAmount: z.coerce.number().optional(),
  maxAmount: z.coerce.number().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortBy: z.enum(['createdAt', 'amount']).default('createdAt').optional(),
  sortDir: z.enum(['asc', 'desc']).default('desc').optional(),
});

export const listSessionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  userId: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type AdjustWalletInput = z.infer<typeof adjustWalletSchema>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;
export type ListSessionsQuery = z.infer<typeof listSessionsQuerySchema>;


