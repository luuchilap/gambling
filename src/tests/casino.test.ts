import request from 'supertest';
import app from '@/index';
import { mockPrismaClient } from './setup';

// Mock Math.random for predictable slot results
const mockMath = Object.create(global.Math);
mockMath.random = jest.fn(() => 0.5);
global.Math = mockMath;

describe('Casino Module', () => {
  let accessToken: string;
  let testUser: any;
  let testWallet: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup test user and wallet data
    testUser = {
      id: 'user_123',
      email: 'casino@example.com',
      username: 'casinotest',
      role: 'PLAYER',
      status: 'ACTIVE',
    };

    testWallet = {
      id: 'wallet_123',
      userId: testUser.id,
      balance: 1000.00,
      bonusBalance: 50.00,
      currency: 'USD',
      isActive: true,
    };

    // Initialize access token
    accessToken = 'mock_access_token';

    // Mock JWT verification
    jest.doMock('jsonwebtoken', () => ({
      verify: jest.fn().mockReturnValue({ userId: testUser.id, email: testUser.email, role: testUser.role }),
    }));
  });

  describe('POST /api/v1/casino/slots/spin', () => {
    const spinData = {
      betAmount: 10,
      lines: 5,
    };

    it('should spin slots successfully with winning result', async () => {
      // Mock wallet found with sufficient balance
      mockPrismaClient.wallet.findUnique.mockResolvedValue(testWallet);
      
      // Mock casino session creation
      mockPrismaClient.casinoSession.create.mockResolvedValue({
        id: 'session_123',
        userId: testUser.id,
        gameType: 'SLOTS',
        betAmount: 50, // 10 * 5 lines
        winAmount: 100,
        status: 'COMPLETED',
        gameData: {
          betAmount: 10,
          lines: 5,
          reels: [[1, 2, 3], [1, 2, 3], [1, 2, 3], [1, 2, 3], [1, 2, 3]],
          paylines: [],
          bonusFeatures: { freeSpins: 0, multipliers: [] },
        },
        result: {
          totalPayout: 100,
          winningLines: [],
        },
        startedAt: new Date(),
        endedAt: new Date(),
      });
      
      // Mock transaction for bet and win
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn().mockResolvedValue(testWallet),
            update: jest.fn()
              .mockResolvedValueOnce({ ...testWallet, balance: 950 }) // After bet
              .mockResolvedValueOnce({ ...testWallet, balance: 1050 }), // After win
          },
          transaction: {
            create: jest.fn()
              .mockResolvedValueOnce({
                id: 'tx_bet',
                type: 'BET',
                amount: 50,
                balanceBefore: 1000,
                balanceAfter: 950,
                description: 'Slots bet - 5 lines',
                status: 'COMPLETED',
                createdAt: new Date(),
              })
              .mockResolvedValueOnce({
                id: 'tx_win',
                type: 'WIN',
                amount: 100,
                balanceBefore: 950,
                balanceAfter: 1050,
                description: 'Slots win - 100',
                status: 'COMPLETED',
                createdAt: new Date(),
              }),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(spinData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.session.gameType).toBe('SLOTS');
      expect(response.body.data.session.betAmount).toBe(50);
      expect(response.body.data.session.winAmount).toBe(100);
      expect(response.body.data.session.gameData).toBeDefined();
      expect(response.body.data.session.result).toBeDefined();

      expect(mockPrismaClient.wallet.findUnique).toHaveBeenCalledWith({
        where: { userId: testUser.id },
      });
      expect(mockPrismaClient.casinoSession.create).toHaveBeenCalled();
    });

    it('should spin slots successfully with losing result', async () => {
      // Mock wallet found with sufficient balance
      mockPrismaClient.wallet.findUnique.mockResolvedValue(testWallet);
      
      // Mock casino session creation with no win
      mockPrismaClient.casinoSession.create.mockResolvedValue({
        id: 'session_123',
        userId: testUser.id,
        gameType: 'SLOTS',
        betAmount: 50,
        winAmount: 0,
        status: 'COMPLETED',
        gameData: {
          betAmount: 10,
          lines: 5,
          reels: [[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 2, 3], [4, 5, 6]],
          paylines: [],
          bonusFeatures: { freeSpins: 0, multipliers: [] },
        },
        result: {
          totalPayout: 0,
          winningLines: [],
        },
        startedAt: new Date(),
        endedAt: new Date(),
      });
      
      // Mock transaction for bet only (no win)
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn().mockResolvedValue(testWallet),
            update: jest.fn().mockResolvedValue({ ...testWallet, balance: 950 }),
          },
          transaction: {
            create: jest.fn().mockResolvedValue({
              id: 'tx_bet',
              type: 'BET',
              amount: 50,
              balanceBefore: 1000,
              balanceAfter: 950,
              description: 'Slots bet - 5 lines',
              status: 'COMPLETED',
              createdAt: new Date(),
            }),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(spinData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.session.winAmount).toBe(0);
    });

    it('should fail with insufficient balance', async () => {
      const insufficientWallet = { ...testWallet, balance: 10 };
      mockPrismaClient.wallet.findUnique.mockResolvedValue(insufficientWallet);

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(spinData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Insufficient balance');
    });

    it('should fail with invalid bet amount', async () => {
      const invalidData = { ...spinData, betAmount: -10 };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with zero bet amount', async () => {
      const invalidData = { ...spinData, betAmount: 0 };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with invalid number of lines', async () => {
      const invalidData = { ...spinData, lines: 0 };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with too many lines', async () => {
      const invalidData = { ...spinData, lines: 100 };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail when wallet not found', async () => {
      mockPrismaClient.wallet.findUnique.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(spinData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Wallet not found');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .send(spinData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/casino/history', () => {
    const mockGameHistory = [
      {
        id: 'session_1',
        gameType: 'SLOTS',
        betAmount: 50,
        winAmount: 100,
        status: 'COMPLETED',
        createdAt: new Date('2023-01-01'),
      },
      {
        id: 'session_2',
        gameType: 'SLOTS',
        betAmount: 25,
        winAmount: 0,
        status: 'COMPLETED',
        createdAt: new Date('2023-01-02'),
      },
    ];

    it('should get game history successfully', async () => {
      // Mock casino sessions found
      mockPrismaClient.casinoSession.findMany.mockResolvedValue(mockGameHistory);
      mockPrismaClient.casinoSession.count.mockResolvedValue(2);

      const response = await request(app)
        .get('/api/v1/casino/history')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.games).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.pagination.total).toBe(2);

      expect(mockPrismaClient.casinoSession.findMany).toHaveBeenCalledWith({
        where: { userId: testUser.id },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
      });
    });

    it('should filter game history by game type', async () => {
      const slotsHistory = [mockGameHistory[0]];
      mockPrismaClient.casinoSession.findMany.mockResolvedValue(slotsHistory);
      mockPrismaClient.casinoSession.count.mockResolvedValue(1);

      const response = await request(app)
        .get('/api/v1/casino/history?gameType=SLOTS')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.games).toHaveLength(1);
      expect(response.body.data.games[0].gameType).toBe('SLOTS');
    });

    it('should filter game history by status', async () => {
      const completedHistory = [mockGameHistory[0]];
      mockPrismaClient.casinoSession.findMany.mockResolvedValue(completedHistory);
      mockPrismaClient.casinoSession.count.mockResolvedValue(1);

      const response = await request(app)
        .get('/api/v1/casino/history?status=COMPLETED')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.games[0].status).toBe('COMPLETED');
    });

    it('should handle pagination correctly', async () => {
      mockPrismaClient.casinoSession.findMany.mockResolvedValue(mockGameHistory);
      mockPrismaClient.casinoSession.count.mockResolvedValue(25);

      const response = await request(app)
        .get('/api/v1/casino/history?page=2&limit=5')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.pagination.page).toBe(2);
      expect(response.body.data.pagination.limit).toBe(5);
      expect(response.body.data.pagination.totalPages).toBe(5);

      expect(mockPrismaClient.casinoSession.findMany).toHaveBeenCalledWith({
        where: { userId: testUser.id },
        orderBy: { createdAt: 'desc' },
        skip: 5,
        take: 5,
      });
    });

    it('should filter by date range', async () => {
      mockPrismaClient.casinoSession.findMany.mockResolvedValue(mockGameHistory);
      mockPrismaClient.casinoSession.count.mockResolvedValue(2);

      const response = await request(app)
        .get('/api/v1/casino/history?startDate=2023-01-01&endDate=2023-01-31')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(mockPrismaClient.casinoSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: testUser.id,
          createdAt: {
            gte: new Date('2023-01-01'),
            lte: new Date('2023-01-31'),
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
      });
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/casino/history')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/casino/stats', () => {
    it('should get casino statistics successfully', async () => {
      // Mock aggregated stats
      mockPrismaClient.casinoSession.aggregate.mockResolvedValue({
        _count: { id: 10 },
        _sum: { betAmount: 500, winAmount: 450 },
        _avg: { betAmount: 50, winAmount: 45 },
      });

      const response = await request(app)
        .get('/api/v1/casino/stats')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.stats).toBeDefined();
      expect(response.body.data.stats.totalGames).toBe(10);
      expect(response.body.data.stats.totalBet).toBe(500);
      expect(response.body.data.stats.totalWin).toBe(450);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/casino/stats')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
