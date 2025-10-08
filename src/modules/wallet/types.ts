import { z } from 'zod';

// Deposit schema
export const depositSchema = z.object({
  amount: z.number().positive('Amount must be positive').max(10000, 'Maximum deposit is $10,000'),
  currency: z.string().default('USD'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
});

// Withdrawal schema
export const withdrawalSchema = z.object({
  amount: z.number().positive('Amount must be positive').max(5000, 'Maximum withdrawal is $5,000'),
  currency: z.string().default('USD'),
  bankAccount: z.string().min(1, 'Bank account is required'),
});

// Transfer schema
export const transferSchema = z.object({
  toUserId: z.string().min(1, 'Recipient user ID is required'),
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().default('USD'),
  description: z.string().optional(),
});

// Transaction history query schema
export const transactionHistorySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z
    .enum(['DEPOSIT', 'WITHDRAWAL', 'BET', 'WIN', 'REFUND', 'BONUS', 'PENALTY'])
    .optional(),
  status: z
    .enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'])
    .optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

// Types
export type DepositInput = z.infer<typeof depositSchema>;
export type WithdrawalInput = z.infer<typeof withdrawalSchema>;
export type TransferInput = z.infer<typeof transferSchema>;
export type TransactionHistoryInput = z.infer<typeof transactionHistorySchema>;

// Wallet response interface
export interface WalletResponse {
  success: boolean;
  message: string;
  data: {
    wallet: {
      id: string;
      balance: number;
      bonusBalance: number;
      currency: string;
      isActive: boolean;
    };
  };
}

// Transaction response interface
export interface TransactionResponse {
  success: boolean;
  message: string;
  data: {
    transaction: {
      id: string;
      type: string;
      amount: number;
      balanceBefore: number;
      balanceAfter: number;
      description: string | null;
      status: string;
      createdAt: Date;
    };
  };
}

// Transaction history response interface
export interface TransactionHistoryResponse {
  success: boolean;
  message: string;
  data: {
    transactions: Array<{
      id: string;
      type: string;
      amount: number;
      balanceBefore: number;
      balanceAfter: number;
      description: string | null;
      status: string;
      createdAt: Date;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}
