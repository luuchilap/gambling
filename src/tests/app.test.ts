import request from 'supertest';
import app from '@/index';

describe('App', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Server is healthy',
      });
      expect(response.body.timestamp).toBeDefined();
      expect(response.body.uptime).toBeDefined();
      expect(response.body.environment).toBe('test');
    });
  });

  describe('GET /api/v1', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/api/v1')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Gambling Backend API v1',
        endpoints: {
          auth: '/api/v1/auth',
          users: '/api/v1/users',
          wallet: '/api/v1/wallet',
          casino: '/api/v1/casino',
          sports: '/api/v1/sports',
          poker: '/api/v1/poker',
        },
      });
    });
  });

  describe('GET /nonexistent', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/nonexistent')
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          message: 'Route GET /nonexistent not found',
          statusCode: 404,
        },
      });
    });
  });
});
