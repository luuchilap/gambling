import request from 'supertest';
import app from '@/index';

describe('Application', () => {
  describe('Health Check', () => {
    it('should return server health status', async () => {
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
      expect(typeof response.body.uptime).toBe('number');
      expect(response.body.uptime).toBeGreaterThanOrEqual(0);
    });

    it('should return valid timestamp format', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      const timestamp = new Date(response.body.timestamp);
      expect(timestamp).toBeInstanceOf(Date);
      expect(timestamp.getTime()).not.toBeNaN();
    });
  });

  describe('API Information', () => {
    it('should return API information with correct structure', async () => {
      const response = await request(app)
        .get('/api/v1')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Gambling Backend API v1',
        documentation: '/api-docs',
        endpoints: {
          auth: '/api/v1/auth',
          users: '/api/v1/users',
          wallet: '/api/v1/wallet',
          casino: '/api/v1/casino',
          sessions: '/api/v1/sessions',
          sports: '/api/v1/sports',
          poker: '/api/v1/poker',
        },
      });
    });

    it('should include all expected endpoints', async () => {
      const response = await request(app)
        .get('/api/v1')
        .expect(200);

      const expectedEndpoints = [
        'auth', 'users', 'wallet', 'casino', 
        'sessions', 'sports', 'poker'
      ];
      
      expectedEndpoints.forEach(endpoint => {
        expect(response.body.endpoints).toHaveProperty(endpoint);
        expect(response.body.endpoints[endpoint]).toMatch(`/api/v1/${endpoint}`);
      });
    });
  });

  describe('Error Handling', () => {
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

    it('should return 404 for non-existent API routes', async () => {
      const response = await request(app)
        .get('/api/v1/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.statusCode).toBe(404);
    });

    it('should handle different HTTP methods for 404', async () => {
      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
      
      for (const method of methods) {
        let response;
        switch (method.toLowerCase()) {
          case 'get':
            response = await request(app).get('/nonexistent').expect(404);
            break;
          case 'post':
            response = await request(app).post('/nonexistent').expect(404);
            break;
          case 'put':
            response = await request(app).put('/nonexistent').expect(404);
            break;
          case 'delete':
            response = await request(app).delete('/nonexistent').expect(404);
            break;
          case 'patch':
            response = await request(app).patch('/nonexistent').expect(404);
            break;
          default:
            continue;
        }

        expect(response.body.success).toBe(false);
        expect(response.body.error.statusCode).toBe(404);
      }
    });
  });

  describe('Middleware', () => {
    it('should include security headers', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.headers).toHaveProperty('x-content-type-options');
      expect(response.headers).toHaveProperty('x-frame-options');
    });

    it('should handle CORS preflight requests', async () => {
      const response = await request(app)
        .options('/api/v1')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'GET')
        .expect(204);

      expect(response.headers).toHaveProperty('access-control-allow-origin');
    });
  });

  describe('Request Processing', () => {
    it('should handle malformed JSON gracefully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should handle large request bodies', async () => {
      const largeData = { data: 'x'.repeat(10000) };
      
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(largeData)
        .expect(400); // Should fail validation, not due to size

      expect(response.body.success).toBe(false);
    });
  });
});
