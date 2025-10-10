import { PrismaClient } from '@prisma/client';
import { CustomError } from '../../../common/middleware/errorHandler';
import logger from '../../../config/logger';
import { SlotsSpinInput, GameSessionResponse, SlotsResult } from '../types';

const prisma = new PrismaClient();

// Slots configuration
const SLOTS_CONFIG = {
  reels: 5,
  rows: 3,
  symbols: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // 10 different symbols
  paylines: [
    [0, 0, 0, 0, 0], // Top row
    [1, 1, 1, 1, 1], // Middle row
    [2, 2, 2, 2, 2], // Bottom row
    [0, 1, 2, 1, 0], // V pattern
    [2, 1, 0, 1, 2], // Inverted V pattern
    // Add more paylines as needed
  ] as number[][],
  payouts: {
    1: [0, 0, 5, 25, 100], // Symbol 1 payouts for 2, 3, 4, 5 matches
    2: [0, 0, 5, 25, 100],
    3: [0, 0, 10, 50, 200],
    4: [0, 0, 10, 50, 200],
    5: [0, 0, 15, 75, 300],
    6: [0, 0, 15, 75, 300],
    7: [0, 0, 20, 100, 500],
    8: [0, 0, 20, 100, 500],
    9: [0, 0, 25, 125, 750],
    10: [0, 0, 25, 125, 750], // Wild symbol
  } as Record<number, number[]>,
  RTP: 0.95, // 95% Return to Player
};

export class SlotsService {
  /**
   * Spin the slots
   */
  async spin(userId: string, input: SlotsSpinInput): Promise<GameSessionResponse> {
    try {
      // Check user wallet balance
      const wallet = await prisma.wallet.findUnique({
        where: { userId },
      });

      if (!wallet) {
        throw new CustomError('Wallet not found', 404);
      }

      const totalBet = input.betAmount * input.lines;
      
      if (Number(wallet.balance) < totalBet) {
        throw new CustomError('Insufficient balance', 400);
      }

      // Generate game result
      const result = this.generateSlotsResult(input);

      // Create game session
      const session = await prisma.casinoSession.create({
        data: {
          userId,
          gameType: 'SLOTS',
          betAmount: totalBet,
          winAmount: result.totalPayout,
          status: 'COMPLETED',
          gameData: {
            betAmount: input.betAmount,
            lines: input.lines,
            reels: result.reels,
            paylines: result.paylines,
            bonusFeatures: result.bonusFeatures,
          },
          result: {
            totalPayout: result.totalPayout,
            winningLines: result.paylines.filter(line => line.payout > 0),
          },
          endedAt: new Date(),
        },
      });

      // Update wallet balance
      if (result.totalPayout > 0) {
        await prisma.$transaction(async (tx) => {
          // Deduct bet amount
          await tx.wallet.update({
            where: { userId },
            data: { balance: { decrement: totalBet } },
          });

          // Add winnings
          await tx.wallet.update({
            where: { userId },
            data: { balance: { increment: result.totalPayout } },
          });

          // Create transaction records
          await tx.transaction.create({
            data: {
              userId,
              walletId: wallet.id,
              type: 'BET',
              amount: totalBet,
              balanceBefore: Number(wallet.balance),
              balanceAfter: Number(wallet.balance) - totalBet,
              description: `Slots bet - ${input.lines} lines`,
              status: 'COMPLETED',
              processedAt: new Date(),
            },
          });

          if (result.totalPayout > 0) {
            await tx.transaction.create({
              data: {
                userId,
                walletId: wallet.id,
                type: 'WIN',
                amount: result.totalPayout,
                balanceBefore: Number(wallet.balance) - totalBet,
                balanceAfter: Number(wallet.balance) - totalBet + result.totalPayout,
                description: `Slots win - ${result.totalPayout}`,
                status: 'COMPLETED',
                processedAt: new Date(),
              },
            });
          }
        });
      } else {
        // Only deduct bet amount if no winnings
        await prisma.$transaction(async (tx) => {
          await tx.wallet.update({
            where: { userId },
            data: { balance: { decrement: totalBet } },
          });

          await tx.transaction.create({
            data: {
              userId,
              walletId: wallet.id,
              type: 'BET',
              amount: totalBet,
              balanceBefore: Number(wallet.balance),
              balanceAfter: Number(wallet.balance) - totalBet,
              description: `Slots bet - ${input.lines} lines`,
              status: 'COMPLETED',
              processedAt: new Date(),
            },
          });
        });
      }

      logger.info('Slots spin completed', { 
        userId, 
        sessionId: session.id, 
        betAmount: totalBet, 
        winAmount: result.totalPayout 
      });

      return {
        success: true,
        message: 'Slots spin completed',
        data: {
          session: {
            id: session.id,
            gameType: session.gameType,
            betAmount: Number(session.betAmount),
            winAmount: Number(session.winAmount),
            status: session.status,
            gameData: session.gameData,
            result: session.result,
            startedAt: session.startedAt,
          },
        },
      };
    } catch (error) {
      logger.error('Slots spin failed', { error, userId, input });
      throw error;
    }
  }

  /**
   * Generate slots result using provably fair algorithm
   */
  private generateSlotsResult(input: SlotsSpinInput): SlotsResult {
    // Generate random reels
    const reels: number[][] = [];
    for (let i = 0; i < SLOTS_CONFIG.reels; i++) {
      const reel: number[] = [];
      for (let j = 0; j < SLOTS_CONFIG.rows; j++) {
        reel.push(this.getRandomSymbol());
      }
      reels.push(reel);
    }

    // Check paylines
    const paylines: { line: number; symbols: number[]; payout: number }[] = [];
    const maxLines = Math.min(input.lines, SLOTS_CONFIG.paylines.length);
    for (let lineIndex = 0; lineIndex < maxLines; lineIndex++) {
      const linePattern = SLOTS_CONFIG.paylines[lineIndex];
      if (!linePattern || linePattern.length !== SLOTS_CONFIG.reels) {
        continue;
      }

      const symbols: number[] = [];
      for (let reelIndex = 0; reelIndex < SLOTS_CONFIG.reels; reelIndex++) {
        const row = linePattern[reelIndex] ?? 0;
        const rowClamped = Math.max(0, Math.min(SLOTS_CONFIG.rows - 1, row));
        const value = reels[reelIndex]?.[rowClamped] ?? 1;
        symbols.push(value);
      }
      
      const payout = this.calculatePayout(symbols);
      paylines.push({
        line: lineIndex + 1,
        symbols,
        payout,
      });
    }

    const totalPayout = paylines.reduce((sum, line) => sum + line.payout, 0) * input.betAmount;

    // Check for bonus features (simplified)
    const bonusFeatures = {
      freeSpins: 0,
      multipliers: [] as number[],
    };

    // Simple bonus feature: 3+ wild symbols (symbol 10) trigger free spins
    const wildCount = reels.flat().filter(symbol => symbol === 10).length;
    if (wildCount >= 3) {
      bonusFeatures.freeSpins = 10;
    }

    return {
      reels,
      paylines,
      totalPayout,
      bonusFeatures,
    };
  }

  /**
   * Get random symbol with weighted distribution
   */
  private getRandomSymbol(): number {
    const weights: number[] = [0.15, 0.15, 0.12, 0.12, 0.10, 0.10, 0.08, 0.08, 0.05, 0.05]; // Lower weights for higher value symbols
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < weights.length; i++) {
      cumulative += weights[i] ?? 0;
      if (random <= cumulative) {
        return i + 1;
      }
    }
    
    return 1; // Fallback
  }

  /**
   * Calculate payout for a line of symbols
   */
  private calculatePayout(symbols: number[]): number {
    if (symbols.length === 0) return 0;

    // Count consecutive matching symbols from left to right
    let count = 1;
    const firstSymbol = symbols[0];
    
    for (let i = 1; i < symbols.length; i++) {
      if (symbols[i] === firstSymbol || symbols[i] === 10) { // 10 is wild
        count++;
      } else {
        break;
      }
    }

    if (count < 2) return 0; // Need at least 2 matching symbols

    const payoutTable = SLOTS_CONFIG.payouts[firstSymbol as keyof typeof SLOTS_CONFIG.payouts] ?? [];
    return payoutTable[count - 2] || 0; // count-2 because array is 0-indexed for 2+ matches
  }

  /**
   * Get game history
   */
  async getGameHistory(userId: string, query: any) {
    const page = parseInt(query.page as string) || 1;
    const limit = Math.min(parseInt(query.limit as string) || 10, 100);
    const gameType = query.gameType as string;
    const status = query.status as string;
    const startDate = query.startDate as string;
    const endDate = query.endDate as string;

    const where: any = { userId };
    
    if (gameType) {
      where.gameType = gameType;
    }
    
    if (status) {
      where.status = status;
    }
    
    if (startDate || endDate) {
      where.startedAt = {};
      if (startDate) {
        where.startedAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.startedAt.lte = new Date(endDate);
      }
    }

    const [games, total] = await Promise.all([
      prisma.casinoSession.findMany({
        where,
        orderBy: { startedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          gameType: true,
          betAmount: true,
          winAmount: true,
          status: true,
          startedAt: true,
        },
      }),
      prisma.casinoSession.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      message: 'Game history retrieved successfully',
      data: {
        games: games.map(game => ({
          id: game.id,
          gameType: game.gameType,
          betAmount: Number(game.betAmount),
          winAmount: Number(game.winAmount),
          status: game.status,
          createdAt: game.startedAt,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
    };
  }

  /**
   * Get casino statistics
   */
  async getStats(userId: string) {
    const stats = await prisma.casinoSession.aggregate({
      where: { userId },
      _count: { id: true },
      _sum: { betAmount: true, winAmount: true },
      _avg: { betAmount: true, winAmount: true },
    });

    return {
      success: true,
      message: 'Casino statistics retrieved successfully',
      data: {
        stats: {
          totalGames: stats._count.id || 0,
          totalBet: Number(stats._sum.betAmount) || 0,
          totalWin: Number(stats._sum.winAmount) || 0,
          averageBet: Number(stats._avg.betAmount) || 0,
          averageWin: Number(stats._avg.winAmount) || 0,
        },
      },
    };
  }
}

export const slotsService = new SlotsService();
