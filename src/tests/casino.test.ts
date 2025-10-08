import request from 'supertest';
import app from '@/index';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Casino', () => {
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    // Create test user and get token
    const userData = {
      email: 'casino@example.com',
      username: 'casinotest',
      firstName: 'Casino',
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

    // Add some funds to wallet
    await request(app)
      .post('/api/v1/wallet/deposit')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        amount: 1000,
        currency: 'USD',
        paymentMethod: 'credit_card',
      });
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.casinoSession.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.wallet.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/v1/casino/slots/spin', () => {
    it('should spin slots successfully', async () => {
      const spinData = {
        betAmount: 10,
        lines: 5,
      };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(spinData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.session.gameType).toBe('SLOTS');
      expect(response.body.data.session.betAmount).toBe(50); // 10 * 5 lines
      expect(response.body.data.session.winAmount).toBeDefined();
      expect(response.body.data.session.gameData).toBeDefined();
      expect(response.body.data.session.result).toBeDefined();
    });

    it('should fail with insufficient balance', async () => {
      const spinData = {
        betAmount: 1000,
        lines: 25,
      };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(spinData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Insufficient balance');
    });

    it('should fail with invalid bet amount', async () => {
      const spinData = {
        betAmount: -10,
        lines: 5,
      };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(spinData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail without authentication', async () => {
      const spinData = {
        betAmount: 10,
        lines: 5,
      };

      const response = await request(app)
        .post('/api/v1/casino/slots/spin')
        .send(spinData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/casino/history', () => {
    it('should get game history', async () => {
      const response = await request(app)
        .get('/api/v1/casino/history')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.games).toBeInstanceOf(Array);
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/casino/history')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
