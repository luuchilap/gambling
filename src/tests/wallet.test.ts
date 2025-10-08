import request from 'supertest';
import app from '@/index';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Wallet', () => {
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    // Create test user and get token
    const userData = {
      email: 'wallet@example.com',
      username: 'wallettest',
      firstName: 'Wallet',
      lastName: 'Test',
      password: 'password123',
      confirmPassword: 'password123',
      dateOfBirth: '1990-01-01',
      country: 'US',
    };

    const registerResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(userData);

    accessToken = registerResponse.body.data.tokens.accessToken;
    userId = registerResponse.body.data.user.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.transaction.deleteMany();
    await prisma.wallet.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('GET /api/v1/wallet/balance', () => {
    it('should get wallet balance', async () => {
      const response = await request(app)
        .get('/api/v1/wallet/balance')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.wallet.balance).toBeDefined();
      expect(response.body.data.wallet.currency).toBe('USD');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/wallet/balance')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/wallet/deposit', () => {
    it('should deposit funds successfully', async () => {
      const depositData = {
        amount: 100,
        currency: 'USD',
        paymentMethod: 'credit_card',
      };

      const response = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(depositData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transaction.type).toBe('DEPOSIT');
      expect(response.body.data.transaction.amount).toBe(100);
    });

    it('should fail with invalid amount', async () => {
      const depositData = {
        amount: -50,
        currency: 'USD',
        paymentMethod: 'credit_card',
      };

      const response = await request(app)
        .post('/api/v1/wallet/deposit')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(depositData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/wallet/withdraw', () => {
    it('should withdraw funds successfully', async () => {
      const withdrawalData = {
        amount: 50,
        currency: 'USD',
        bankAccount: '1234567890',
      };

      const response = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(withdrawalData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transaction.type).toBe('WITHDRAWAL');
      expect(response.body.data.transaction.amount).toBe(50);
    });

    it('should fail with insufficient balance', async () => {
      const withdrawalData = {
        amount: 10000,
        currency: 'USD',
        bankAccount: '1234567890',
      };

      const response = await request(app)
        .post('/api/v1/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(withdrawalData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Insufficient balance');
    });
  });

  describe('GET /api/v1/wallet/transactions', () => {
    it('should get transaction history', async () => {
      const response = await request(app)
        .get('/api/v1/wallet/transactions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions).toBeInstanceOf(Array);
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should filter transactions by type', async () => {
      const response = await request(app)
        .get('/api/v1/wallet/transactions?type=DEPOSIT')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.transactions.every((tx: any) => tx.type === 'DEPOSIT')).toBe(true);
    });
  });
});
