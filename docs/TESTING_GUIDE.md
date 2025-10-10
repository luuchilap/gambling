# Testing Guide

## Overview

This guide provides comprehensive information about testing the gambling backend server. The test suite includes unit tests, integration tests, and end-to-end tests covering all modules and functionality.

## Test Structure

```
src/tests/
├── setup.ts              # Test configuration and mocks
├── app.test.ts           # Application-level tests
├── auth.test.ts          # Authentication tests
├── wallet.test.ts        # Wallet functionality tests
├── casino.test.ts        # Casino game tests
└── sessions.test.ts      # Session management tests
```

## Test Configuration

### Jest Configuration (`jest.config.js`)

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/tests/**',
    '!src/**/*.test.ts',
    '!src/**/*.spec.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  setupFilesAfterEnv: ['<rootDir>/src/tests/setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testTimeout: 10000,
};
```

### Test Setup (`src/tests/setup.ts`)

The test setup file configures:
- Environment variables for testing
- Prisma client mocking
- Redis client mocking
- Logger mocking
- bcryptjs mocking

## Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- --testPathPattern=auth.test.ts

# Run specific test case
npm test -- --testNamePattern="should register user successfully"

# Run tests with verbose output
npm test -- --verbose
```

### Test Coverage

```bash
# Generate coverage report
npm run test:coverage

# View coverage in browser
open coverage/lcov-report/index.html
```

## Test Categories

### 1. Application Tests (`app.test.ts`)

**Purpose**: Test application-level functionality and middleware.

**Test Cases**:
- Health check endpoint
- API information endpoint
- 404 error handling
- CORS configuration
- Security headers
- Malformed JSON handling
- Large request body handling

**Key Tests**:
```typescript
describe('Application Tests', () => {
  it('should return 200 for health check', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('should handle CORS preflight requests', async () => {
    const response = await request(app).options('/api/v1/auth/login');
    expect(response.status).toBe(204);
  });

  it('should return 404 for non-existent routes', async () => {
    const response = await request(app).get('/api/v1/non-existent');
    expect(response.status).toBe(404);
  });
});
```

### 2. Authentication Tests (`auth.test.ts`)

**Purpose**: Test user authentication, registration, and session management.

**Test Cases**:
- User registration
- User login
- Token refresh
- Profile retrieval
- Password change
- Logout functionality
- Error handling

**Key Tests**:
```typescript
describe('Authentication Tests', () => {
  it('should register user successfully', async () => {
    const userData = {
      email: 'test@example.com',
      username: 'testuser',
      firstName: 'Test',
      lastName: 'User',
      password: 'password123',
      confirmPassword: 'password123',
      dateOfBirth: '1990-01-01',
      country: 'US'
    };

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(userData);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(userData.email);
  });

  it('should login user successfully', async () => {
    const loginData = {
      email: 'test@example.com',
      password: 'password123'
    };

    const response = await request(app)
      .post('/api/v1/auth/login')
      .send(loginData);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.tokens.accessToken).toBeDefined();
  });
});
```

### 3. Wallet Tests (`wallet.test.ts`)

**Purpose**: Test wallet operations and financial transactions.

**Test Cases**:
- Balance retrieval
- Deposit operations
- Withdrawal operations
- Transfer operations
- Transaction history
- Error handling

**Key Tests**:
```typescript
describe('Wallet Tests', () => {
  it('should get wallet balance', async () => {
    const response = await request(app)
      .get('/api/v1/wallet/balance')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.wallet.balance).toBeDefined();
  });

  it('should deposit funds', async () => {
    const depositData = {
      amount: 100.00,
      currency: 'USD',
      paymentMethod: 'credit_card'
    };

    const response = await request(app)
      .post('/api/v1/wallet/deposit')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(depositData);

    expect(response.status).toBe(200);
    expect(response.body.data.transaction.type).toBe('deposit');
  });
});
```

### 4. Casino Tests (`casino.test.ts`)

**Purpose**: Test casino game functionality and sessions.

**Test Cases**:
- Slot machine spins
- Game history retrieval
- Casino statistics
- Betting validation
- Win calculations

**Key Tests**:
```typescript
describe('Casino Tests', () => {
  it('should spin slots successfully', async () => {
    const spinData = {
      betAmount: 10.00,
      lines: 20
    };

    const response = await request(app)
      .post('/api/v1/casino/slots/spin')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(spinData);

    expect(response.status).toBe(200);
    expect(response.body.data.session.gameType).toBe('slots');
  });

  it('should get game history', async () => {
    const response = await request(app)
      .get('/api/v1/casino/history')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.sessions).toBeDefined();
  });
});
```

### 5. Session Tests (`sessions.test.ts`)

**Purpose**: Test session management functionality.

**Test Cases**:
- List active sessions
- Get session details
- Revoke individual sessions
- Revoke all sessions
- Session validation

**Key Tests**:
```typescript
describe('Session Tests', () => {
  it('should list active sessions', async () => {
    const response = await request(app)
      .get('/api/v1/sessions')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.sessions).toBeDefined();
  });

  it('should revoke session', async () => {
    const response = await request(app)
      .delete(`/api/v1/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.revoked).toBe(true);
  });
});
```

## Mocking Strategy

### Database Mocking

The test suite uses comprehensive mocking to isolate tests:

```typescript
// Mock Prisma Client
const mockPrismaClient = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  wallet: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  transaction: {
    create: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  session: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
  casinoSession: {
    create: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn(),
  },
  $transaction: jest.fn(),
};

jest.mock('@/config/database', () => ({
  default: mockPrismaClient,
}));
```

### External Service Mocking

```typescript
// Mock Redis
jest.mock('@/config/redis', () => ({
  default: {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
  },
}));

// Mock Logger
jest.mock('@/config/logger', () => ({
  default: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

// Mock bcryptjs
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));
```

## Test Data Management

### Test Fixtures

```typescript
// Test user data
const testUser = {
  id: 'user_123',
  email: 'test@example.com',
  username: 'testuser',
  firstName: 'Test',
  lastName: 'User',
  password: 'hashedPassword123',
  dateOfBirth: new Date('1990-01-01'),
  country: 'US',
  isEmailVerified: true,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Test wallet data
const testWallet = {
  id: 'wallet_123',
  userId: 'user_123',
  balance: 1000.00,
  bonusBalance: 50.00,
  currency: 'USD',
  createdAt: new Date(),
  updatedAt: new Date(),
};
```

### Mock Data Setup

```typescript
beforeEach(() => {
  // Reset all mocks
  jest.clearAllMocks();
  
  // Setup default mock responses
  mockPrismaClient.user.findUnique.mockResolvedValue(testUser);
  mockPrismaClient.wallet.findUnique.mockResolvedValue(testWallet);
  
  // Setup bcrypt mocks
  const bcrypt = require('bcryptjs');
  bcrypt.hash.mockResolvedValue('hashedPassword123');
  bcrypt.compare.mockResolvedValue(true);
});
```

## Test Coverage Analysis

### Coverage Targets

- **Unit Tests**: 90%+ coverage
- **Integration Tests**: 80%+ coverage
- **Critical Paths**: 100% coverage
- **Error Scenarios**: 100% coverage

### Coverage Reports

```bash
# Generate coverage report
npm run test:coverage

# View HTML coverage report
open coverage/lcov-report/index.html
```

### Coverage Configuration

```javascript
// jest.config.js
collectCoverageFrom: [
  'src/**/*.ts',
  '!src/**/*.d.ts',
  '!src/tests/**',
  '!src/**/*.test.ts',
  '!src/**/*.spec.ts',
],
coverageThreshold: {
  global: {
    branches: 80,
    functions: 80,
    lines: 80,
    statements: 80,
  },
},
```

## Performance Testing

### Load Testing

```typescript
describe('Performance Tests', () => {
  it('should handle concurrent requests', async () => {
    const requests = Array(100).fill().map(() => 
      request(app).get('/api/v1/health')
    );
    
    const responses = await Promise.all(requests);
    responses.forEach(response => {
      expect(response.status).toBe(200);
    });
  });
});
```

### Memory Testing

```typescript
describe('Memory Tests', () => {
  it('should not leak memory during operations', async () => {
    const initialMemory = process.memoryUsage();
    
    // Perform operations
    for (let i = 0; i < 1000; i++) {
      await request(app).get('/api/v1/health');
    }
    
    const finalMemory = process.memoryUsage();
    const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
    
    expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024); // 10MB
  });
});
```

## Security Testing

### Authentication Testing

```typescript
describe('Security Tests', () => {
  it('should reject invalid tokens', async () => {
    const response = await request(app)
      .get('/api/v1/wallet/balance')
      .set('Authorization', 'Bearer invalid_token');
    
    expect(response.status).toBe(401);
  });

  it('should rate limit authentication attempts', async () => {
    const requests = Array(10).fill().map(() => 
      request(app).post('/api/v1/auth/login').send({
        email: 'test@example.com',
        password: 'wrongpassword'
      })
    );
    
    const responses = await Promise.all(requests);
    const rateLimited = responses.filter(r => r.status === 429);
    expect(rateLimited.length).toBeGreaterThan(0);
  });
});
```

### Input Validation Testing

```typescript
describe('Input Validation Tests', () => {
  it('should reject malformed JSON', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "test@example.com", "password": "password123"'); // Missing closing brace
    
    expect(response.status).toBe(400);
  });

  it('should reject large request bodies', async () => {
    const largeData = 'x'.repeat(11 * 1024 * 1024); // 11MB
    
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ data: largeData });
    
    expect(response.status).toBe(400);
  });
});
```

## Continuous Integration

### GitHub Actions

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:13
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: gambling_test_db
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      
      redis:
        image: redis:6
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Upload coverage
        uses: codecov/codecov-action@v1
```

## Debugging Tests

### Debug Mode

```bash
# Run tests in debug mode
npm test -- --detectOpenHandles --forceExit

# Run specific test with debug output
npm test -- --testNamePattern="should register user" --verbose
```

### Test Debugging Tips

1. **Use `console.log`** for debugging test flow
2. **Check mock calls** with `expect(mockFunction).toHaveBeenCalledWith(...)`
3. **Verify async operations** with proper `await` statements
4. **Check test isolation** by clearing mocks between tests

### Common Issues

#### 1. Async/Await Issues
```typescript
// ❌ Wrong
it('should test async operation', () => {
  request(app).get('/api/v1/health').then(response => {
    expect(response.status).toBe(200);
  });
});

// ✅ Correct
it('should test async operation', async () => {
  const response = await request(app).get('/api/v1/health');
  expect(response.status).toBe(200);
});
```

#### 2. Mock Reset Issues
```typescript
// ❌ Wrong
beforeEach(() => {
  // Mocks not reset
});

// ✅ Correct
beforeEach(() => {
  jest.clearAllMocks();
  // Setup fresh mock data
});
```

#### 3. Database Connection Issues
```typescript
// ❌ Wrong
// Using real database in tests

// ✅ Correct
// Using mocked database
jest.mock('@/config/database', () => ({
  default: mockPrismaClient,
}));
```

## Best Practices

### 1. Test Organization
- Group related tests in `describe` blocks
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)

### 2. Mock Management
- Reset mocks between tests
- Use realistic mock data
- Mock external dependencies

### 3. Test Data
- Use consistent test fixtures
- Clean up test data after tests
- Avoid hardcoded values

### 4. Error Testing
- Test both success and failure scenarios
- Verify error messages and status codes
- Test edge cases and boundary conditions

### 5. Performance
- Keep tests fast and isolated
- Use parallel execution where possible
- Avoid unnecessary I/O operations

## Test Maintenance

### Regular Updates
- Update tests when adding new features
- Refactor tests when changing implementation
- Remove obsolete tests

### Coverage Monitoring
- Monitor coverage trends
- Set coverage thresholds
- Address coverage gaps

### Test Documentation
- Document complex test scenarios
- Explain test setup and teardown
- Maintain test data documentation

This comprehensive testing guide ensures robust test coverage and reliable test execution for the gambling backend server.
