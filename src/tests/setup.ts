import { PrismaClient } from '@prisma/client';

// Mock Prisma client for testing
jest.mock('@/config/database', () => ({
  default: new PrismaClient({
    datasources: {
      db: {
        url: 'postgresql://test:test@localhost:5432/gambling_test_db',
      },
    },
  }),
}));

// Mock Redis client for testing
jest.mock('@/config/redis', () => ({
  default: {
    connect: jest.fn(),
    disconnect: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    expire: jest.fn(),
  },
}));

// Mock logger for testing
jest.mock('@/config/logger', () => ({
  default: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    log: jest.fn(),
  },
}));

// Set test environment variables
process.env['NODE_ENV'] = 'test';
process.env['DATABASE_URL'] = 'postgresql://test:test@localhost:5432/gambling_test_db';
process.env['REDIS_URL'] = 'redis://localhost:6379';
process.env['JWT_SECRET'] = 'test-jwt-secret-key-for-testing-purposes-only';
process.env['JWT_REFRESH_SECRET'] = 'test-jwt-refresh-secret-key-for-testing-purposes-only';
process.env['SESSION_SECRET'] = 'test-session-secret-key-for-testing-purposes-only';

// Global test timeout
jest.setTimeout(10000);
