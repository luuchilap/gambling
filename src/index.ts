import 'dotenv/config';
import express from 'express';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/environment';
import logger from './config/logger';
import { swaggerSpec } from './config/swagger';
import { securityMiddleware } from './common/middleware/security';
import { corsMiddleware } from './common/middleware/cors';
import { morganMiddleware, requestIdMiddleware } from './common/middleware/logging';
import { generalRateLimiter } from './common/middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './common/middleware/errorHandler';

// Import routes
import authRoutes from './modules/auth/routes';
import userRoutes from './modules/users/routes';
import walletRoutes from './modules/wallet/routes';
import casinoRoutes from './modules/casino/routes';
import sessionsRoutes from './modules/sessions/routes';
import adminRoutes from './modules/admin/routes';
// import sportsRoutes from '@/modules/sports/routes';
// import pokerRoutes from '@/modules/poker/routes';

const app = express();

// Trust proxy for accurate IP addresses
app.set('trust proxy', 1);

// Security middleware
app.use(securityMiddleware);

// CORS middleware
app.use(corsMiddleware);

// Compression middleware
app.use(compression());

// Request ID middleware
app.use(requestIdMiddleware);

// Logging middleware
app.use(morganMiddleware);

// Rate limiting
app.use(generalRateLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// JSON parsing error handler
app.use((error: any, _req: any, res: any, next: any) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Invalid JSON format',
        statusCode: 400,
      },
    });
  }
  next(error);
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     description: Check if the server is running and healthy
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Server is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Server is healthy
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: '2023-01-01T00:00:00.000Z'
 *                 uptime:
 *                   type: number
 *                   example: 3600.5
 *                 environment:
 *                   type: string
 *                   example: development
 */
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.NODE_ENV,
  });
});

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Gambling Backend API Documentation',
  customfavIcon: '/favicon.ico',
}));

/**
 * @swagger
 * /api/v1:
 *   get:
 *     summary: API information
 *     description: Get information about the API and available endpoints
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Gambling Backend API v1
 *                 documentation:
 *                   type: string
 *                   example: /api-docs
 *                 endpoints:
 *                   type: object
 *                   properties:
 *                     auth:
 *                       type: string
 *                       example: /api/v1/auth
 *                     users:
 *                       type: string
 *                       example: /api/v1/users
 *                     wallet:
 *                       type: string
 *                       example: /api/v1/wallet
 *                     casino:
 *                       type: string
 *                       example: /api/v1/casino
 *                     sessions:
 *                       type: string
 *                       example: /api/v1/sessions
 *                     sports:
 *                       type: string
 *                       example: /api/v1/sports
 *                     poker:
 *                       type: string
 *                       example: /api/v1/poker
 */
app.get('/api/v1', (_req, res) => {
  res.status(200).json({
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

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/casino', casinoRoutes);
app.use('/api/v1/sessions', sessionsRoutes);
app.use('/api/v1/admin', adminRoutes);
// app.use('/api/v1/sports', sportsRoutes);
// app.use('/api/v1/poker', pokerRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    const server = app.listen(env.PORT, env.HOST, () => {
      logger.info(`Server running on http://${env.HOST}:${env.PORT}`);
      logger.info(`Environment: ${env.NODE_ENV}`);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });

      // Force close after 30 seconds
      setTimeout(() => {
        logger.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server only if not in test environment
if (env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
