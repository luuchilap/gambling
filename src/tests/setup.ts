// Import PrismaClient for type reference

// Set test environment variables before any imports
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
// Disable rate limiting for tests
process.env['RATE_LIMIT_WINDOW_MS'] = '60000'; // 1 minute
process.env['RATE_LIMIT_MAX_REQUESTS'] = '1000'; // Very high limit for tests

// Mock Prisma client for testing
const mockPrismaClient = {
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
  wallet: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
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
  transaction: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
  },
  casinoSession: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn(),
  },
  $transaction: jest.fn(),
  $disconnect: jest.fn(),
};

jest.mock('@/config/database', () => ({
  default: mockPrismaClient,
}));

// Mock Redis client for testing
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

// Global test timeout
jest.setTimeout(30000);

// Global test setup
beforeAll(async () => {
  // Reset all mocks before each test suite
  jest.clearAllMocks();
});

afterAll(async () => {
  // Clean up after all tests
  if (mockPrismaClient.$disconnect) {
    await mockPrismaClient.$disconnect();
  }
});

// Export mock for use in tests
export { mockPrismaClient };
