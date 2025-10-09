import { PrismaClient } from '@prisma/client';
import { CustomError } from '../../../common/middleware/errorHandler';
import logger from '../../../config/logger';
import { 
  DepositInput, 
  WithdrawalInput, 
  TransferInput, 
  TransactionHistoryInput,
  WalletResponse,
  TransactionResponse,
  TransactionHistoryResponse 
} from '../types';

const prisma = new PrismaClient();

export class WalletService {
  /**
   * Get wallet balance
   */
  async getBalance(userId: string): Promise<WalletResponse> {
    try {
      const wallet = await prisma.wallet.findUnique({
        where: { userId },
      });

      if (!wallet) {
        throw new CustomError('Wallet not found', 404);
      }

      return {
        success: true,
        message: 'Wallet balance retrieved successfully',
        data: {
          wallet: {
            id: wallet.id,
            balance: Number(wallet.balance),
            bonusBalance: Number(wallet.bonusBalance),
            currency: wallet.currency,
            isActive: wallet.isActive,
          },
        },
      };
    } catch (error) {
      logger.error('Get balance failed', { error, userId });
      throw error;
    }
  }

  /**
   * Deposit funds
   */
  async deposit(userId: string, input: DepositInput): Promise<TransactionResponse> {
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Get wallet
        const wallet = await tx.wallet.findUnique({
          where: { userId },
        });

        if (!wallet) {
          throw new CustomError('Wallet not found', 404);
        }

        if (!wallet.isActive) {
          throw new CustomError('Wallet is inactive', 400);
        }

        const balanceBefore = Number(wallet.balance);
        const balanceAfter = balanceBefore + input.amount;

        // Update wallet balance
        await tx.wallet.update({
          where: { userId },
          data: { balance: balanceAfter },
        });

        // Create transaction record
        const transaction = await tx.transaction.create({
          data: {
            userId,
            walletId: wallet.id,
            type: 'DEPOSIT',
            amount: input.amount,
            balanceBefore,
            balanceAfter,
            description: `Deposit via ${input.paymentMethod}`,
            status: 'COMPLETED',
            processedAt: new Date(),
            metadata: {
              paymentMethod: input.paymentMethod,
              currency: input.currency,
            },
          },
        });

        return transaction;
      });

      logger.info('Deposit successful', { userId, amount: input.amount });

      return {
        success: true,
        message: 'Deposit successful',
        data: {
          transaction: {
            id: result.id,
            type: result.type,
            amount: Number(result.amount),
            balanceBefore: Number(result.balanceBefore),
            balanceAfter: Number(result.balanceAfter),
            description: result.description,
            status: result.status,
            createdAt: result.createdAt,
          },
        },
      };
    } catch (error) {
      logger.error('Deposit failed', { error, userId, input });
      throw error;
    }
  }

  /**
   * Withdraw funds
   */
  async withdraw(userId: string, input: WithdrawalInput): Promise<TransactionResponse> {
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Get wallet
        const wallet = await tx.wallet.findUnique({
          where: { userId },
        });

        if (!wallet) {
          throw new CustomError('Wallet not found', 404);
        }

        if (!wallet.isActive) {
          throw new CustomError('Wallet is inactive', 400);
        }

        const balanceBefore = Number(wallet.balance);
        
        if (balanceBefore < input.amount) {
          throw new CustomError('Insufficient balance', 400);
        }

        const balanceAfter = balanceBefore - input.amount;

        // Update wallet balance
        await tx.wallet.update({
          where: { userId },
          data: { balance: balanceAfter },
        });

        // Create transaction record
        const transaction = await tx.transaction.create({
          data: {
            userId,
            walletId: wallet.id,
            type: 'WITHDRAWAL',
            amount: input.amount,
            balanceBefore,
            balanceAfter,
            description: `Withdrawal to ${input.bankAccount}`,
            status: 'PENDING', // Would need approval process
            metadata: {
              bankAccount: input.bankAccount,
              currency: input.currency,
            },
          },
        });

        return transaction;
      });

      logger.info('Withdrawal initiated', { userId, amount: input.amount });

      return {
        success: true,
        message: 'Withdrawal request submitted',
        data: {
          transaction: {
            id: result.id,
            type: result.type,
            amount: Number(result.amount),
            balanceBefore: Number(result.balanceBefore),
            balanceAfter: Number(result.balanceAfter),
            description: result.description,
            status: result.status,
            createdAt: result.createdAt,
          },
        },
      };
    } catch (error) {
      logger.error('Withdrawal failed', { error, userId, input });
      throw error;
    }
  }

  /**
   * Transfer funds to another user
   */
  async transfer(userId: string, input: TransferInput): Promise<TransactionResponse> {
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Get sender wallet
        const senderWallet = await tx.wallet.findUnique({
          where: { userId },
        });

        if (!senderWallet) {
          throw new CustomError('Sender wallet not found', 404);
        }

        if (!senderWallet.isActive) {
          throw new CustomError('Sender wallet is inactive', 400);
        }

        // Get recipient wallet
        const recipientWallet = await tx.wallet.findUnique({
          where: { userId: input.toUserId },
        });

        if (!recipientWallet) {
          throw new CustomError('Recipient wallet not found', 404);
        }

        if (!recipientWallet.isActive) {
          throw new CustomError('Recipient wallet is inactive', 400);
        }

        const senderBalanceBefore = Number(senderWallet.balance);
        
        if (senderBalanceBefore < input.amount) {
          throw new CustomError('Insufficient balance', 400);
        }

        const senderBalanceAfter = senderBalanceBefore - input.amount;
        const recipientBalanceBefore = Number(recipientWallet.balance);
        const recipientBalanceAfter = recipientBalanceBefore + input.amount;

        // Update both wallets
        await tx.wallet.update({
          where: { userId },
          data: { balance: senderBalanceAfter },
        });

        await tx.wallet.update({
          where: { userId: input.toUserId },
          data: { balance: recipientBalanceAfter },
        });

        // Create transaction records for both users
        const senderTransaction = await tx.transaction.create({
          data: {
            userId,
            walletId: senderWallet.id,
            type: 'WITHDRAWAL',
            amount: input.amount,
            balanceBefore: senderBalanceBefore,
            balanceAfter: senderBalanceAfter,
            description: `Transfer to user ${input.toUserId}${input.description ? `: ${input.description}` : ''}`,
            status: 'COMPLETED',
            processedAt: new Date(),
            metadata: {
              toUserId: input.toUserId,
              currency: input.currency,
            },
          },
        });

        await tx.transaction.create({
          data: {
            userId: input.toUserId,
            walletId: recipientWallet.id,
            type: 'DEPOSIT',
            amount: input.amount,
            balanceBefore: recipientBalanceBefore,
            balanceAfter: recipientBalanceAfter,
            description: `Transfer from user ${userId}${input.description ? `: ${input.description}` : ''}`,
            status: 'COMPLETED',
            processedAt: new Date(),
            metadata: {
              fromUserId: userId,
              currency: input.currency,
            },
          },
        });

        return senderTransaction;
      });

      logger.info('Transfer successful', { 
        fromUserId: userId, 
        toUserId: input.toUserId, 
        amount: input.amount 
      });

      return {
        success: true,
        message: 'Transfer successful',
        data: {
          transaction: {
            id: result.id,
            type: result.type,
            amount: Number(result.amount),
            balanceBefore: Number(result.balanceBefore),
            balanceAfter: Number(result.balanceAfter),
            description: result.description,
            status: result.status,
            createdAt: result.createdAt,
          },
        },
      };
    } catch (error) {
      logger.error('Transfer failed', { error, userId, input });
      throw error;
    }
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(
    userId: string, 
    input: TransactionHistoryInput
  ): Promise<TransactionHistoryResponse> {
    try {
      const { page, limit, type, status, startDate, endDate } = input;
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = { userId };
      
      if (type) where.type = type;
      if (status) where.status = status;
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = new Date(startDate);
        if (endDate) where.createdAt.lte = new Date(endDate);
      }

      // Get transactions and total count
      const [transactions, total] = await Promise.all([
        prisma.transaction.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.transaction.count({ where }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        success: true,
        message: 'Transaction history retrieved successfully',
        data: {
          transactions: transactions.map(tx => ({
            id: tx.id,
            type: tx.type,
            amount: Number(tx.amount),
            balanceBefore: Number(tx.balanceBefore),
            balanceAfter: Number(tx.balanceAfter),
            description: tx.description,
            status: tx.status,
            createdAt: tx.createdAt,
          })),
          pagination: {
            page,
            limit,
            total,
            totalPages,
          },
        },
      };
    } catch (error) {
      logger.error('Get transaction history failed', { error, userId, input });
      throw error;
    }
  }
}

export const walletService = new WalletService();
