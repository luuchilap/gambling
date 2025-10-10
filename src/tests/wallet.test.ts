import request from 'supertest';
import app from '@/index';
import { mockPrismaClient } from './setup';

describe('Wallet Module', () => {
  let accessToken: string;
  let testWallet: any;
  let testUser: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup test user and wallet data
    testUser = {
      id: 'user_123',
      email: 'wallet@example.com',
      username: 'wallettest',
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
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Initialize access token
    accessToken = 'mock_access_token';

    // Mock JWT verification
    jest.doMock('jsonwebtoken', () => ({
      verify: jest.fn().mockReturnValue({ userId: testUser.id, email: testUser.email, role: testUser.role }),
    }));
  });

  describe('GET /api/v1/wallet/balance', () => {
    it('should get wallet balance successfully', async () => {
      // Mock wallet found
      mockPrismaClient.wallet.findUnique.mockResolvedValue(testWallet);

      const response = await request(app)
        .get('/api/v1/wallet/balance')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.wallet.balance).toBe(1000);
      expect(response.body.data.wallet.bonusBalance).toBe(50);
      expect(response.body.data.wallet.currency).toBe('USD');
      expect(response.body.data.wallet.isActive).toBe(true);

      expect(mockPrismaClient.wallet.findUnique).toHaveBeenCalledWith({
        where: { userId: testUser.id },
      });
    });

    it('should fail when wallet not found', async () => {
      // Mock wallet not found
      mockPrismaClient.wallet.findUnique.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/v1/wallet/balance')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Wallet not found');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/wallet/balance')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/wallet/deposit', () => {
    const depositData = {
      amount: 100,
      currency: 'USD',
      paymentMethod: 'credit_card',
    };

    it('should deposit funds successfully', async () => {
      // Mock wallet found
      mockPrismaClient.wallet.findUnique.mockResolvedValue(testWallet);
      
      // Mock transaction
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn().mockResolvedValue(testWallet),
            update: jest.fn().mockResolvedValue({ ...testWallet, balance: 1100 }),
          },
          transaction: {
            create: jest.fn().mockResolvedValue({
              id: 'tx_123',
              type: 'DEPOSIT',
              amount: 100,
              balanceBefore: 1000,
              balanceAfter: 1100,
              description: 'Deposit via credit_card',
              status: 'COMPLETED',
              createdAt: new Date(),
            }),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(depositData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transaction.type).toBe('DEPOSIT');
      expect(response.body.data.transaction.amount).toBe(100);
      expect(response.body.data.transaction.balanceBefore).toBe(1000);
      expect(response.body.data.transaction.balanceAfter).toBe(1100);
    });

    it('should fail with invalid amount', async () => {
      const invalidData = { ...depositData, amount: -50 };

      const response = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with zero amount', async () => {
      const invalidData = { ...depositData, amount: 0 };

      const response = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail when wallet not found', async () => {
      // Mock wallet not found
      mockPrismaClient.wallet.findUnique.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(depositData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Wallet not found');
    });

    it('should fail when wallet is inactive', async () => {
      const inactiveWallet = { ...testWallet, isActive: false };
      mockPrismaClient.wallet.findUnique.mockResolvedValue(inactiveWallet);

      const response = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(depositData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Wallet is inactive');
    });
  });

  describe('POST /api/v1/wallet/withdraw', () => {
    const withdrawalData = {
      amount: 50,
      currency: 'USD',
      bankAccount: '1234567890',
    };

    it('should withdraw funds successfully', async () => {
      // Mock wallet found
      mockPrismaClient.wallet.findUnique.mockResolvedValue(testWallet);
      
      // Mock transaction
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn().mockResolvedValue(testWallet),
            update: jest.fn().mockResolvedValue({ ...testWallet, balance: 950 }),
          },
          transaction: {
            create: jest.fn().mockResolvedValue({
              id: 'tx_123',
              type: 'WITHDRAWAL',
              amount: 50,
              balanceBefore: 1000,
              balanceAfter: 950,
              description: 'Withdrawal to 1234567890',
              status: 'PENDING',
              createdAt: new Date(),
            }),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(withdrawalData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transaction.type).toBe('WITHDRAWAL');
      expect(response.body.data.transaction.amount).toBe(50);
      expect(response.body.data.transaction.status).toBe('PENDING');
    });

    it('should fail with insufficient balance', async () => {
      const insufficientData = { ...withdrawalData, amount: 10000 };
      
      // Mock wallet found
      mockPrismaClient.wallet.findUnique.mockResolvedValue(testWallet);
      
      // Mock transaction that throws insufficient balance error
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn().mockResolvedValue(testWallet),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(insufficientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Insufficient balance');
    });

    it('should fail with invalid amount', async () => {
      const invalidData = { ...withdrawalData, amount: -50 };

      const response = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail without bank account', async () => {
      const invalidData = { ...withdrawalData, bankAccount: '' };

      const response = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/wallet/transfer', () => {
    const transferData = {
      toUserId: 'user_456',
      amount: 100,
      currency: 'USD',
      description: 'Test transfer',
    };

    it('should transfer funds successfully', async () => {
      const recipientWallet = { ...testWallet, id: 'wallet_456', userId: 'user_456', balance: 500 };
      
      // Mock both wallets found
      mockPrismaClient.wallet.findUnique
        .mockResolvedValueOnce(testWallet) // Sender wallet
        .mockResolvedValueOnce(recipientWallet); // Recipient wallet
      
      // Mock transaction
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn()
              .mockResolvedValueOnce(testWallet)
              .mockResolvedValueOnce(recipientWallet),
            update: jest.fn()
              .mockResolvedValueOnce({ ...testWallet, balance: 900 })
              .mockResolvedValueOnce({ ...recipientWallet, balance: 600 }),
          },
          transaction: {
            create: jest.fn()
              .mockResolvedValueOnce({
                id: 'tx_123',
                type: 'WITHDRAWAL',
                amount: 100,
                balanceBefore: 1000,
                balanceAfter: 900,
                description: 'Transfer to user user_456: Test transfer',
                status: 'COMPLETED',
                createdAt: new Date(),
              })
              .mockResolvedValueOnce({
                id: 'tx_124',
                type: 'DEPOSIT',
                amount: 100,
                balanceBefore: 500,
                balanceAfter: 600,
                description: 'Transfer from user user_123: Test transfer',
                status: 'COMPLETED',
                createdAt: new Date(),
              }),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/wallet/transfer')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(transferData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transaction.type).toBe('WITHDRAWAL');
      expect(response.body.data.transaction.amount).toBe(100);
    });

    it('should fail when recipient wallet not found', async () => {
      // Mock sender wallet found, recipient not found
      mockPrismaClient.wallet.findUnique
        .mockResolvedValueOnce(testWallet)
        .mockResolvedValueOnce(null);
      
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn()
              .mockResolvedValueOnce(testWallet)
              .mockResolvedValueOnce(null),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/wallet/transfer')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(transferData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Recipient wallet not found');
    });

    it('should fail with insufficient balance', async () => {
      const insufficientData = { ...transferData, amount: 10000 };
      
      // Mock both wallets found
      mockPrismaClient.wallet.findUnique
        .mockResolvedValueOnce(testWallet)
        .mockResolvedValueOnce({ ...testWallet, id: 'wallet_456', userId: 'user_456' });
      
      mockPrismaClient.$transaction.mockImplementation(async (callback) => {
        const mockTx = {
          wallet: {
            findUnique: jest.fn()
              .mockResolvedValueOnce(testWallet)
              .mockResolvedValueOnce({ ...testWallet, id: 'wallet_456', userId: 'user_456' }),
          },
        };
        return callback(mockTx);
      });

      const response = await request(app)
        .post('/api/v1/wallet/transfer')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(insufficientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Insufficient balance');
    });
  });

  describe('GET /api/v1/wallet/transactions', () => {
    const mockTransactions = [
      {
        id: 'tx_1',
        type: 'DEPOSIT',
        amount: 100,
        balanceBefore: 900,
        balanceAfter: 1000,
        description: 'Deposit via credit_card',
        status: 'COMPLETED',
        createdAt: new Date('2023-01-01'),
      },
      {
        id: 'tx_2',
        type: 'WITHDRAWAL',
        amount: 50,
        balanceBefore: 1000,
        balanceAfter: 950,
        description: 'Withdrawal to 1234567890',
        status: 'PENDING',
        createdAt: new Date('2023-01-02'),
      },
    ];

    it('should get transaction history successfully', async () => {
      // Mock transactions found
      mockPrismaClient.transaction.findMany.mockResolvedValue(mockTransactions);
      mockPrismaClient.transaction.count.mockResolvedValue(2);

      const response = await request(app)
        .get('/api/v1/wallet/transactions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.pagination.total).toBe(2);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(10);

      expect(mockPrismaClient.transaction.findMany).toHaveBeenCalledWith({
        where: { userId: testUser.id },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
      });
    });

    it('should filter transactions by type', async () => {
      const depositTransactions = [mockTransactions[0]];
      mockPrismaClient.transaction.findMany.mockResolvedValue(depositTransactions);
      mockPrismaClient.transaction.count.mockResolvedValue(1);

      const response = await request(app)
        .get('/api/v1/wallet/transactions?type=DEPOSIT')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions).toHaveLength(1);
      expect(response.body.data.transactions[0].type).toBe('DEPOSIT');

      expect(mockPrismaClient.transaction.findMany).toHaveBeenCalledWith({
        where: { userId: testUser.id, type: 'DEPOSIT' },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
      });
    });

    it('should filter transactions by status', async () => {
      const pendingTransactions = [mockTransactions[1]];
      mockPrismaClient.transaction.findMany.mockResolvedValue(pendingTransactions);
      mockPrismaClient.transaction.count.mockResolvedValue(1);

      const response = await request(app)
        .get('/api/v1/wallet/transactions?status=PENDING')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions[0].status).toBe('PENDING');
    });

    it('should handle pagination correctly', async () => {
      mockPrismaClient.transaction.findMany.mockResolvedValue(mockTransactions);
      mockPrismaClient.transaction.count.mockResolvedValue(25);

      const response = await request(app)
        .get('/api/v1/wallet/transactions?page=2&limit=5')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.pagination.page).toBe(2);
      expect(response.body.data.pagination.limit).toBe(5);
      expect(response.body.data.pagination.totalPages).toBe(5);

      expect(mockPrismaClient.transaction.findMany).toHaveBeenCalledWith({
        where: { userId: testUser.id },
        orderBy: { createdAt: 'desc' },
        skip: 5, // (page - 1) * limit
        take: 5,
      });
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/wallet/transactions')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
