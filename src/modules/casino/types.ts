import { z } from 'zod';

// Slots spin schema
export const slotsSpinSchema = z.object({
  betAmount: z.number().positive('Bet amount must be positive').max(1000, 'Maximum bet is $1,000'),
  lines: z.number().int().min(1, 'Must bet at least 1 line').max(25, 'Maximum 25 lines'),
});

// Blackjack start schema
export const blackjackStartSchema = z.object({
  betAmount: z.number().positive('Bet amount must be positive').max(1000, 'Maximum bet is $1,000'),
});

// Blackjack action schema
export const blackjackActionSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  action: z.enum(['HIT', 'STAND', 'DOUBLE', 'SPLIT', 'SURRENDER']),
});

// Roulette spin schema
export const rouletteSpinSchema = z.object({
  betAmount: z.number().positive('Bet amount must be positive').max(1000, 'Maximum bet is $1,000'),
  bets: z.array(z.object({
    type: z.enum(['STRAIGHT', 'SPLIT', 'STREET', 'CORNER', 'LINE', 'COLUMN', 'DOZEN', 'EVEN_ODD', 'RED_BLACK', 'HIGH_LOW']),
    numbers: z.array(z.number().int().min(0).max(36)).optional(),
    amount: z.number().positive(),
  })).min(1, 'At least one bet is required'),
});

// Game session response interface
export interface GameSessionResponse {
  success: boolean;
  message: string;
  data: {
    session: {
      id: string;
      gameType: string;
      betAmount: number;
      winAmount: number;
      status: string;
      gameData: any;
      result?: any;
      startedAt: Date;
    };
  };
}

// Slots result interface
export interface SlotsResult {
  reels: number[][];
  paylines: Array<{
    line: number;
    symbols: number[];
    payout: number;
  }>;
  totalPayout: number;
  bonusFeatures: {
    freeSpins: number;
    multipliers: number[];
  };
}

// Blackjack result interface
export interface BlackjackResult {
  playerHand: number[];
  dealerHand: number[];
  playerTotal: number;
  dealerTotal: number;
  result: 'WIN' | 'LOSE' | 'PUSH' | 'BLACKJACK';
  payout: number;
}

// Roulette result interface
export interface RouletteResult {
  winningNumber: number;
  color: 'RED' | 'BLACK' | 'GREEN';
  evenOdd: 'EVEN' | 'ODD';
  highLow: 'HIGH' | 'LOW';
  bets: Array<{
    type: string;
    numbers: number[];
    amount: number;
    payout: number;
    won: boolean;
  }>;
  totalPayout: number;
}

// Types
export type SlotsSpinInput = z.infer<typeof slotsSpinSchema>;
export type BlackjackStartInput = z.infer<typeof blackjackStartSchema>;
export type BlackjackActionInput = z.infer<typeof blackjackActionSchema>;
export type RouletteSpinInput = z.infer<typeof rouletteSpinSchema>;
