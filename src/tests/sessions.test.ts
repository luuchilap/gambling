import request from 'supertest';
import app from '@/index';
import { mockPrismaClient } from './setup';

describe('Sessions Module', () => {
  let accessToken: string;
  let testUser: any;
  let mockSessions: any[];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup test user data
    testUser = {
      id: 'user_123',
      email: 'sessions@example.com',
      username: 'sessionstest',
      role: 'PLAYER',
      status: 'ACTIVE',
    };

    // Initialize access token
    accessToken = 'mock_access_token';

    // Setup mock sessions data
    mockSessions = [
      {
        id: 'session_1',
        token: 'token_1',
        deviceInfo: { browser: 'Chrome', os: 'Windows' },
        ipAddress: '192.168.1.1',
        isActive: true,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
      },
      {
        id: 'session_2',
        token: 'token_2',
        deviceInfo: { browser: 'Firefox', os: 'macOS' },
        ipAddress: '192.168.1.2',
        isActive: true,
        expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        createdAt: new Date('2023-01-02'),
        updatedAt: new Date('2023-01-02'),
      },
      {
        id: 'session_3',
        token: 'token_3',
        deviceInfo: { browser: 'Safari', os: 'iOS' },
        ipAddress: '192.168.1.3',
        isActive: false, // Inactive session
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        createdAt: new Date('2023-01-03'),
        updatedAt: new Date('2023-01-03'),
      },
    ];

    // Mock JWT verification
    jest.doMock('jsonwebtoken', () => ({
      verify: jest.fn().mockReturnValue({ userId: testUser.id, email: testUser.email, role: testUser.role }),
    }));
  });

  describe('GET /api/v1/sessions', () => {
    it('should get active sessions successfully', async () => {
      // Mock active sessions found
      const activeSessions = mockSessions.filter(s => s.isActive);
      mockPrismaClient.session.findMany.mockResolvedValue(activeSessions);

      const response = await request(app)
        .get('/api/v1/sessions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.sessions).toHaveLength(2);
      expect(response.body.data.sessions[0].isActive).toBe(true);
      expect(response.body.data.sessions[1].isActive).toBe(true);

      expect(mockPrismaClient.session.findMany).toHaveBeenCalledWith({
        where: { userId: testUser.id, isActive: true },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          token: true,
          refreshToken: true,
          deviceInfo: true,
          ipAddress: true,
          isActive: true,
          expiresAt: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });

    it('should return empty array when no active sessions', async () => {
      // Mock no active sessions
      mockPrismaClient.session.findMany.mockResolvedValue([]);

      const response = await request(app)
        .get('/api/v1/sessions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.sessions).toHaveLength(0);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
      .get('/api/v1/sessions')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/sessions/:sessionId', () => {
    it('should revoke a specific session successfully', async () => {
      const sessionId = 'session_1';
      const targetSession = mockSessions[0];
      
      // Mock session found and belongs to user
      mockPrismaClient.session.findUnique.mockResolvedValue({
        ...targetSession,
        userId: testUser.id,
      });
      
      // Mock session update
      mockPrismaClient.session.update.mockResolvedValue({
        ...targetSession,
        isActive: false,
      });

      const response = await request(app)
        .delete(`/api/v1/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.revoked).toBe(true);

      expect(mockPrismaClient.session.findUnique).toHaveBeenCalledWith({
        where: { id: sessionId },
      });
      expect(mockPrismaClient.session.update).toHaveBeenCalledWith({
        where: { id: sessionId },
        data: { isActive: false },
      });
    });

    it('should fail when session not found', async () => {
      const sessionId = 'nonexistent_session';
      
      // Mock session not found
      mockPrismaClient.session.findUnique.mockResolvedValue(null);

      const response = await request(app)
        .delete(`/api/v1/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Session not found');
    });

    it('should fail when session belongs to different user', async () => {
      const sessionId = 'session_1';
      
      // Mock session found but belongs to different user
      mockPrismaClient.session.findUnique.mockResolvedValue({
        ...mockSessions[0],
        userId: 'different_user_id',
      });

      const response = await request(app)
        .delete(`/api/v1/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Session not found');
    });

    it('should return false when session is already inactive', async () => {
      const sessionId = 'session_3'; // Already inactive session
      
      // Mock inactive session found
      mockPrismaClient.session.findUnique.mockResolvedValue({
        ...mockSessions[2],
        userId: testUser.id,
        isActive: false,
      });

      const response = await request(app)
        .delete(`/api/v1/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.revoked).toBe(false);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .delete('/api/v1/sessions/session_1')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/sessions/revoke-all', () => {
    it('should revoke all active sessions successfully', async () => {
      const activeSessions = mockSessions.filter(s => s.isActive);
      
      // Mock active sessions found
      mockPrismaClient.session.findMany.mockResolvedValue(activeSessions);
      
      // Mock session updates
      mockPrismaClient.session.updateMany.mockResolvedValue({ count: 2 });

      const response = await request(app)
        .post('/api/v1/sessions/revoke-all')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.count).toBe(2);

      expect(mockPrismaClient.session.findMany).toHaveBeenCalledWith({
        where: { userId: testUser.id, isActive: true },
      });
      expect(mockPrismaClient.session.updateMany).toHaveBeenCalledWith({
        where: { userId: testUser.id, isActive: true },
        data: { isActive: false },
      });
    });

    it('should return zero count when no active sessions', async () => {
      // Mock no active sessions
      mockPrismaClient.session.findMany.mockResolvedValue([]);
      mockPrismaClient.session.updateMany.mockResolvedValue({ count: 0 });

      const response = await request(app)
        .post('/api/v1/sessions/revoke-all')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.count).toBe(0);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
      .post('/api/v1/sessions/revoke-all')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/sessions/:sessionId', () => {
    it('should get specific session details successfully', async () => {
      const sessionId = 'session_1';
      const targetSession = mockSessions[0];
      
      // Mock session found
      mockPrismaClient.session.findUnique.mockResolvedValue({
        ...targetSession,
        userId: testUser.id,
      });

      const response = await request(app)
        .get(`/api/v1/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.session.id).toBe(sessionId);
      expect(response.body.data.session.isActive).toBe(true);

      expect(mockPrismaClient.session.findUnique).toHaveBeenCalledWith({
        where: { id: sessionId },
        select: {
          id: true,
          token: true,
          deviceInfo: true,
          ipAddress: true,
          isActive: true,
          expiresAt: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });

    it('should fail when session not found', async () => {
      const sessionId = 'nonexistent_session';
      
      // Mock session not found
      mockPrismaClient.session.findUnique.mockResolvedValue(null);

      const response = await request(app)
        .get(`/api/v1/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Session not found');
    });

    it('should fail when session belongs to different user', async () => {
      const sessionId = 'session_1';
      
      // Mock session found but belongs to different user
      mockPrismaClient.session.findUnique.mockResolvedValue({
        ...mockSessions[0],
        userId: 'different_user_id',
      });

      const response = await request(app)
        .get(`/api/v1/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Session not found');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/sessions/session_1')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});


