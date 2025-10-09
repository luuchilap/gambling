import request from 'supertest';
import app from '@/index';

jest.mock('@/common/guards/authGuard', () => ({
  authGuard: (_req: any, _res: any, next: any) => {
    _req.user = { id: 'user_1', email: 'u@example.com', role: 'PLAYER', status: 'ACTIVE', isBlocked: false };
    next();
  },
}));

const mockList = jest.fn();
const mockRevoke = jest.fn();
const mockRevokeAll = jest.fn();

jest.mock('@/modules/sessions/services/sessionsService', () => ({
  sessionsService: {
    listUserSessions: (...args: any[]) => mockList(...args),
    revokeSession: (...args: any[]) => mockRevoke(...args),
    revokeAll: (...args: any[]) => mockRevokeAll(...args),
  },
}));

describe('Sessions API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /api/v1/sessions returns active sessions', async () => {
    mockList.mockResolvedValueOnce([
      { id: 's1', token: 't1', ipAddress: '1.1.1.1', isActive: true, expiresAt: new Date(), createdAt: new Date(), updatedAt: new Date() },
    ]);

    const res = await request(app)
      .get('/api/v1/sessions')
      .set('Authorization', 'Bearer fake');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.sessions).toHaveLength(1);
    expect(mockList).toHaveBeenCalledWith('user_1');
  });

  it('DELETE /api/v1/sessions/:sessionId revokes a session', async () => {
    mockRevoke.mockResolvedValueOnce({ revoked: true });

    const res = await request(app)
      .delete('/api/v1/sessions/s1')
      .set('Authorization', 'Bearer fake');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({ revoked: true });
    expect(mockRevoke).toHaveBeenCalledWith('user_1', 's1');
  });

  it('POST /api/v1/sessions/revoke-all revokes all sessions', async () => {
    mockRevokeAll.mockResolvedValueOnce({ count: 3 });

    const res = await request(app)
      .post('/api/v1/sessions/revoke-all')
      .set('Authorization', 'Bearer fake');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({ count: 3 });
    expect(mockRevokeAll).toHaveBeenCalledWith('user_1');
  });
});


