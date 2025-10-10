/**
 * Test Setup Configuration
 * 
 * This file configures the test environment with:
 * - Environment variables for testing
 * - Mock implementations for external dependencies
 * - Jest configuration for isolated testing
 * 
 * @fileoverview Test setup and configuration for the gambling backend server
 */

// Set test environment variables before any imports
// This ensures all modules use test configuration
process.env['NODE_ENV'] = 'test';
process.env['DATABASE_URL'] = 'postgresql://test:test@localhost:5432/gambling_test_db';
process.env['REDIS_URL'] = 'redis://localhost:6379';
process.env['JWT_SECRET'] = 'test-jwt-secret-key-for-testing-purposes-only';
process.env['JWT_REFRESH_SECRET'] = 'test-jwt-refresh-secret-key-for-testing-purposes-only';
process.env['SESSION_SECRET'] = 'test-session-secret-key-for-testing-purposes-only';
process.env['BCRYPT_ROUNDS'] = '10';
process.env['JWT_EXPIRES_IN'] = '1h';
process.env['JWT_REFRESH_EXPIRES_IN'] = '7d';
process.env['PORT'] = '3001';
process.env['HOST'] = 'localhost';

// Disable rate limiting for tests to prevent 429 errors
process.env['RATE_LIMIT_WINDOW_MS'] = '60000'; // 1 minute
process.env['RATE_LIMIT_MAX_REQUESTS'] = '1000'; // Very high limit for tests

/**
 * Mock Prisma Client for Testing
 * 
 * This mock provides a complete Prisma client interface for testing
 * without requiring a real database connection. All database operations
 * are mocked to return predictable results for consistent testing.
 */
const mockPrismaClient = {
  // User model mock - handles user authentication and profile operations
  user: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
  
  // Wallet model mock - handles financial transactions and balance operations
  wallet: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
  
  // Session model mock - handles user sessions and device management
  session: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
  
  // Transaction model mock - handles financial transaction records
  transaction: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(), // For pagination
  },
  
  // Casino session model mock - handles casino game sessions and results
  casinoSession: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(), // For pagination
    aggregate: jest.fn(), // For statistics calculations
  },
  
  // Transaction wrapper for atomic operations
  $transaction: jest.fn(),
  $disconnect: jest.fn(),
};

/**
 * Mock Database Configuration
 * 
 * Replaces the real Prisma client with our mock implementation
 * to ensure tests run in isolation without database dependencies.
 */
jest.mock('@/config/database', () => ({
  default: mockPrismaClient,
}));

/**
 * Mock Redis Client for Testing
 * 
 * Provides a mock Redis client for testing session management
 * and caching functionality without requiring a real Redis instance.
 * All methods return resolved promises with appropriate mock values.
 */
jest.mock('@/config/redis', () => ({
  default: {
    connect: jest.fn().mockResolvedValue(undefined),
    disconnect: jest.fn().mockResolvedValue(undefined),
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK'),
    del: jest.fn().mockResolvedValue(1),
    exists: jest.fn().mockResolvedValue(0),
    expire: jest.fn().mockResolvedValue(1),
  },
}));

/**
 * Mock Logger for Testing
 * 
 * Replaces the Winston logger with Jest mocks to prevent
 * console output during tests and allow assertion on log calls.
 * All log levels are mocked for comprehensive testing.
 */
jest.mock('@/config/logger', () => ({
  default: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    log: jest.fn(),
  },
}));

/**
 * Global Test Timeout Configuration
 * 
 * Sets a 30-second timeout for all tests to prevent hanging
 * and ensure tests complete within a reasonable time frame.
 */
jest.setTimeout(30000);

/**
 * Global Test Setup
 * 
 * Configures the test environment before running any tests.
 * This includes clearing all mocks to ensure test isolation.
 */
beforeAll(async () => {
  // Reset all mocks before each test suite
  jest.clearAllMocks();
});

/**
 * Global Test Cleanup
 * 
 * Performs cleanup operations after all tests have completed.
 * This includes disconnecting from the mock database and
 * any final cleanup tasks.
 */
afterAll(async () => {
  // Clean up after all tests
  if (mockPrismaClient.$disconnect) {
    await mockPrismaClient.$disconnect();
  }
});

/**
 * Export Mock for Use in Tests
 * 
 * Makes the mock Prisma client available for use in individual
 * test files for setting up specific test scenarios and assertions.
 */
export { mockPrismaClient };
