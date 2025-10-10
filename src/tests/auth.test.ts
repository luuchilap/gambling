import request from 'supertest';
import app from '@/index';
import { mockPrismaClient } from './setup';

// Mock bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('Authentication Module', () => {
  let accessToken: string;
  let refreshToken: string;
  let testUser: any;
  let bcrypt: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup test user data
    testUser = {
      id: 'user_123',
      email: 'test@example.com',
      username: 'testuser',
      firstName: 'Test',
      lastName: 'User',
      passwordHash: 'hashed_password',
      role: 'PLAYER',
      status: 'ACTIVE',
      isEmailVerified: false,
      isKycVerified: false,
      isBlocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Initialize tokens
    accessToken = 'mock_access_token';
    refreshToken = 'mock_refresh_token';

        // Mock bcrypt functions
        bcrypt = require('bcryptjs');
        bcrypt.hash.mockResolvedValue('hashed_password');
        bcrypt.compare.mockResolvedValue(true);
  });

  describe('POST /api/v1/auth/register', () => {
    const validUserData = {
      email: 'test@example.com',
      username: 'testuser',
      firstName: 'Test',
      lastName: 'User',
      password: 'password123',
      confirmPassword: 'password123',
      dateOfBirth: '1990-01-01',
      country: 'US',
      phoneNumber: '+1234567890',
    };

    it('should register a new user successfully', async () => {
      // Mock no existing user
      mockPrismaClient.user.findFirst.mockResolvedValue(null);
      
      // Mock user creation
      mockPrismaClient.user.create.mockResolvedValue(testUser);
      
      // Mock wallet creation
      mockPrismaClient.wallet.create.mockResolvedValue({
        id: 'wallet_123',
        userId: testUser.id,
        balance: 0,
        bonusBalance: 0,
        currency: 'USD',
        isActive: true,
      });
      
      // Mock session creation
      mockPrismaClient.session.create.mockResolvedValue({
        id: 'session_123',
        userId: testUser.id,
        token: 'session_token',
        refreshToken: 'refresh_token',
        isActive: true,
        expiresAt: new Date(),
      });

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(validUserData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(validUserData.email);
      expect(response.body.data.tokens.accessToken).toBeDefined();
      expect(response.body.data.tokens.refreshToken).toBeDefined();

      // Verify Prisma calls
      expect(mockPrismaClient.user.findFirst).toHaveBeenCalledWith({
        where: {
          OR: [
            { email: validUserData.email },
            { username: validUserData.username },
          ],
        },
      });
      expect(mockPrismaClient.user.create).toHaveBeenCalled();
      expect(mockPrismaClient.wallet.create).toHaveBeenCalled();
      expect(mockPrismaClient.session.create).toHaveBeenCalled();
    });

    it('should fail when user already exists', async () => {
      // Mock existing user
      mockPrismaClient.user.findFirst.mockResolvedValue(testUser);

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(validUserData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already exists');
    });

    it('should fail with invalid email format', async () => {
      const invalidData = { ...validUserData, email: 'invalid-email' };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with password mismatch', async () => {
      const invalidData = { ...validUserData, confirmPassword: 'different' };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with missing required fields', async () => {
      const invalidData = { email: 'test@example.com' };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    const loginData = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login with valid credentials', async () => {
      // Mock user found
      mockPrismaClient.user.findUnique.mockResolvedValue(testUser);
      
          // Mock password verification
          bcrypt.compare.mockResolvedValue(true);
      
      // Mock user update
      mockPrismaClient.user.update.mockResolvedValue(testUser);
      
      // Mock session creation
      mockPrismaClient.session.create.mockResolvedValue({
        id: 'session_123',
        userId: testUser.id,
        token: 'session_token',
        refreshToken: 'refresh_token',
        isActive: true,
        expiresAt: new Date(),
      });

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.tokens.accessToken).toBeDefined();
      expect(response.body.data.tokens.refreshToken).toBeDefined();

      accessToken = response.body.data.tokens.accessToken;
      refreshToken = response.body.data.tokens.refreshToken;
    });

    it('should fail with invalid email', async () => {
      // Mock user not found
      mockPrismaClient.user.findUnique.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Invalid email or password');
    });

    it('should fail with invalid password', async () => {
      // Mock user found but wrong password
      mockPrismaClient.user.findUnique.mockResolvedValue(testUser);
      const bcrypt = require('bcryptjs');
        bcrypt.compare.mockResolvedValue(false);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Invalid email or password');
    });

    it('should fail when account is blocked', async () => {
      const blockedUser = { ...testUser, isBlocked: true };
      mockPrismaClient.user.findUnique.mockResolvedValue(blockedUser);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Account is blocked');
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('should refresh access token with valid refresh token', async () => {
      // Mock session found
      mockPrismaClient.session.findFirst.mockResolvedValue({
        id: 'session_123',
        userId: testUser.id,
        refreshToken: 'valid_refresh_token',
        isActive: true,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        user: testUser,
      });

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'valid_refresh_token' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
    });

    it('should fail with invalid refresh token', async () => {
      // Mock no session found
      mockPrismaClient.session.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid_token' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should fail with expired refresh token', async () => {
      // Mock expired session
      mockPrismaClient.session.findFirst.mockResolvedValue({
        id: 'session_123',
        userId: testUser.id,
        refreshToken: 'expired_refresh_token',
        isActive: true,
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        user: testUser,
      });

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'expired_refresh_token' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/profile', () => {
    it('should get user profile with valid token', async () => {
      // Mock user found
      mockPrismaClient.user.findUnique.mockResolvedValue(testUser);

      const response = await request(app)
        .get('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
    });

    it('should fail without authorization header', async () => {
      const response = await request(app)
        .get('/api/v1/auth/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should fail with invalid token format', async () => {
      const response = await request(app)
        .get('/api/v1/auth/profile')
        .set('Authorization', 'InvalidToken')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should logout successfully with refresh token', async () => {
      // Mock session update
      mockPrismaClient.session.updateMany.mockResolvedValue({ count: 1 });

      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(mockPrismaClient.session.updateMany).toHaveBeenCalledWith({
        where: {
          userId: expect.any(String),
          refreshToken,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      });
    });

    it('should logout successfully without refresh token', async () => {
      // Mock session update
      mockPrismaClient.session.updateMany.mockResolvedValue({ count: 1 });

      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should fail without authorization', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/change-password', () => {
    it('should change password successfully', async () => {
      // Mock user found
      mockPrismaClient.user.findUnique.mockResolvedValue(testUser);
      
      // Mock password verification and hash
      bcrypt.compare.mockResolvedValue(true);
      bcrypt.hash.mockResolvedValue('new_hashed_password');
      
      // Mock user update
      mockPrismaClient.user.update.mockResolvedValue(testUser);
      
      // Mock session deactivation
      mockPrismaClient.session.updateMany.mockResolvedValue({ count: 1 });

      const changePasswordData = {
        currentPassword: 'password123',
        newPassword: 'newpassword123',
        confirmPassword: 'newpassword123',
      };

      const response = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(changePasswordData)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should fail with incorrect current password', async () => {
      // Mock user found
      mockPrismaClient.user.findUnique.mockResolvedValue(testUser);
      
          // Mock password verification failure
          bcrypt.compare.mockResolvedValue(false);

      const changePasswordData = {
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword123',
        confirmPassword: 'newpassword123',
      };

      const response = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(changePasswordData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Current password is incorrect');
    });
  });
});
