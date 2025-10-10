# Development Guide

## Overview

This guide provides comprehensive information for developers working on the gambling backend server. It covers development workflow, coding standards, testing practices, and contribution guidelines.

## Development Environment Setup

### Prerequisites

**Required Software:**
- Node.js 18+ (LTS recommended)
- npm 8+ or yarn 1.22+
- PostgreSQL 13+
- Redis 6+ (optional for development)
- Git 2.30+

**Development Tools:**
- VS Code (recommended)
- TypeScript 5.0+
- ESLint + Prettier
- Jest for testing
- Prisma for database management

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd gambling-backend

# Install dependencies
npm install

# Set up environment
cp env.example .env
# Edit .env with development values

# Set up database
npx prisma migrate dev
npx prisma generate

# Seed database (optional)
npx prisma db seed

# Start development server
npm run dev
```

### VS Code Configuration

**Recommended Extensions:**
- TypeScript and JavaScript Language Features
- ESLint
- Prettier - Code formatter
- Prisma
- GitLens
- REST Client
- Thunder Client

**VS Code Settings (`.vscode/settings.json`):**
```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "typescript.suggest.autoImports": true,
  "files.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/.git": true
  }
}
```

## Project Structure

```
src/
├── common/                 # Shared utilities and middleware
│   ├── decorators/         # Custom decorators
│   ├── guards/            # Authentication guards
│   ├── middleware/        # Express middleware
│   ├── utils/             # Utility functions
│   └── validators/        # Custom validators
├── config/                # Configuration files
│   ├── database.ts        # Database configuration
│   ├── environment.ts     # Environment variables
│   ├── logger.ts          # Logging configuration
│   ├── redis.ts           # Redis configuration
│   └── swagger.ts         # API documentation
├── modules/               # Feature modules
│   ├── auth/              # Authentication module
│   │   ├── controllers/   # Route controllers
│   │   ├── routes.ts      # Route definitions
│   │   ├── services/      # Business logic
│   │   └── types.ts       # Type definitions
│   ├── users/             # User management
│   ├── wallet/            # Wallet operations
│   ├── casino/            # Casino games
│   ├── sessions/          # Session management
│   └── admin/             # Admin functions
├── tests/                 # Test files
│   ├── setup.ts           # Test configuration
│   ├── app.test.ts        # Application tests
│   ├── auth.test.ts       # Authentication tests
│   ├── wallet.test.ts     # Wallet tests
│   ├── casino.test.ts     # Casino tests
│   └── sessions.test.ts   # Session tests
├── websocket/             # WebSocket handlers
└── index.ts               # Application entry point
```

## Coding Standards

### TypeScript Guidelines

**Type Definitions:**
```typescript
// Use interfaces for object shapes
interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
  updatedAt: Date;
}

// Use types for unions and primitives
type UserRole = 'user' | 'admin' | 'moderator';
type TransactionType = 'deposit' | 'withdrawal' | 'transfer' | 'bet' | 'win';

// Use enums for constants
enum GameType {
  SLOTS = 'slots',
  POKER = 'poker',
  BLACKJACK = 'blackjack'
}
```

**Function Definitions:**
```typescript
// Use explicit return types
async function getUserById(id: string): Promise<User | null> {
  return await prisma.user.findUnique({
    where: { id }
  });
}

// Use arrow functions for callbacks
const users = await Promise.all(
  userIds.map(async (id) => await getUserById(id))
);
```

**Error Handling:**
```typescript
// Use custom error classes
class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Use try-catch for async operations
try {
  const user = await createUser(userData);
  return user;
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    throw new ValidationError('User already exists', 'email');
  }
  throw error;
}
```

### Naming Conventions

**Files and Directories:**
- Use kebab-case for directories: `user-management/`
- Use camelCase for files: `userService.ts`
- Use PascalCase for classes: `UserController`
- Use camelCase for functions: `getUserById`
- Use UPPER_CASE for constants: `MAX_RETRY_ATTEMPTS`

**Variables and Functions:**
```typescript
// Good
const userEmail = 'user@example.com';
const isUserActive = true;
const getUserProfile = async (userId: string) => { ... };

// Bad
const user_email = 'user@example.com';
const is_user_active = true;
const GetUserProfile = async (user_id: string) => { ... };
```

**Database Fields:**
```typescript
// Use camelCase for Prisma fields
const user = await prisma.user.findUnique({
  where: { email: userEmail },
  select: {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
    createdAt: true
  }
});
```

### Code Organization

**Module Structure:**
```typescript
// routes.ts - Route definitions
import { Router } from 'express';
import { authController } from './controllers/authController';
import { validateBody } from '../../common/middleware/validation';
import { registerSchema } from './types';

const router = Router();

router.post('/register', 
  validateBody(registerSchema),
  authController.register
);

export default router;
```

**Controller Pattern:**
```typescript
// controllers/authController.ts
import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { CustomError } from '../../common/middleware/errorHandler';

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const userData = req.body;
      const result = await authService.register(userData);
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          success: false,
          error: {
            message: error.message,
            statusCode: error.statusCode
          }
        });
      }
      
      res.status(500).json({
        success: false,
        error: {
          message: 'Internal server error',
          statusCode: 500
        }
      });
    }
  }
};
```

**Service Pattern:**
```typescript
// services/authService.ts
import bcrypt from 'bcryptjs';
import { sign } from 'jsonwebtoken';
import prisma from '../../config/database';
import { env } from '../../config/environment';
import { CustomError } from '../../common/middleware/errorHandler';

export const authService = {
  async register(userData: RegisterInput): Promise<AuthResponse> {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email }
    });
    
    if (existingUser) {
      throw new CustomError('User already exists', 409);
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    
    // Create user
    const user = await prisma.user.create({
      data: {
        ...userData,
        password: hashedPassword
      }
    });
    
    // Generate tokens
    const accessToken = sign(
      { userId: user.id },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );
    
    return {
      user,
      tokens: {
        accessToken,
        expiresIn: 3600
      }
    };
  }
};
```

## Development Workflow

### Git Workflow

**Branch Naming:**
- `feature/user-authentication` - New features
- `bugfix/login-error-handling` - Bug fixes
- `hotfix/security-patch` - Critical fixes
- `refactor/database-queries` - Code refactoring

**Commit Messages:**
```
feat: add user registration endpoint
fix: resolve authentication token expiration
docs: update API documentation
test: add unit tests for wallet service
refactor: optimize database queries
```

**Pull Request Process:**
1. Create feature branch from `main`
2. Implement changes with tests
3. Run linting and tests
4. Create pull request
5. Code review and approval
6. Merge to `main`

### Development Commands

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server

# Testing
npm test                # Run all tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Run tests with coverage
npm run test:debug      # Run tests in debug mode

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint errors
npm run format          # Format code with Prettier
npm run type-check      # Check TypeScript types

# Database
npm run db:migrate      # Run database migrations
npm run db:seed         # Seed database
npm run db:reset        # Reset database
npm run db:studio       # Open Prisma Studio
```

### Environment Configuration

**Development Environment:**
```bash
# .env.development
NODE_ENV=development
PORT=3000
HOST=localhost

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/gambling_dev

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secrets (use weak secrets for development)
JWT_SECRET=dev-jwt-secret
JWT_REFRESH_SECRET=dev-refresh-secret
SESSION_SECRET=dev-session-secret

# Security (relaxed for development)
BCRYPT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=1000
```

**Environment Variables:**
```typescript
// config/environment.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().default('3000'),
  HOST: z.string().default('localhost'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().optional(),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  SESSION_SECRET: z.string().min(32),
  BCRYPT_ROUNDS: z.string().transform(Number).default(12),
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default(100)
});

export const env = envSchema.parse(process.env);
```

## Testing Guidelines

### Test Structure

**Test File Organization:**
```typescript
// tests/auth.test.ts
import request from 'supertest';
import app from '../index';
import { mockPrismaClient } from './setup';

describe('Authentication Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register user successfully', async () => {
      // Arrange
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

      mockPrismaClient.user.findUnique.mockResolvedValue(null);
      mockPrismaClient.user.create.mockResolvedValue({
        id: 'user_123',
        ...userData,
        password: 'hashedPassword'
      });

      // Act
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      // Assert
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
    });

    it('should return 409 if user already exists', async () => {
      // Arrange
      const userData = { /* ... */ };
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'existing_user',
        email: userData.email
      });

      // Act
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      // Assert
      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });
  });
});
```

### Test Best Practices

**1. Test Isolation:**
```typescript
beforeEach(() => {
  // Clear all mocks
  jest.clearAllMocks();
  
  // Reset test data
  mockPrismaClient.user.findUnique.mockResolvedValue(null);
});
```

**2. Descriptive Test Names:**
```typescript
// Good
it('should return 400 when email is invalid', () => {});
it('should create user with valid data', () => {});
it('should hash password before saving', () => {});

// Bad
it('should work', () => {});
it('should handle error', () => {});
it('should test user', () => {});
```

**3. AAA Pattern:**
```typescript
it('should register user successfully', async () => {
  // Arrange
  const userData = { /* test data */ };
  mockPrismaClient.user.create.mockResolvedValue(mockUser);
  
  // Act
  const response = await request(app)
    .post('/api/v1/auth/register')
    .send(userData);
  
  // Assert
  expect(response.status).toBe(201);
  expect(response.body.success).toBe(true);
});
```

**4. Mock Management:**
```typescript
// Mock external dependencies
jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashedPassword'),
  compare: jest.fn().mockResolvedValue(true)
}));

// Mock database
jest.mock('@/config/database', () => ({
  default: mockPrismaClient
}));
```

## Database Development

### Prisma Schema Management

**Schema Updates:**
```prisma
// prisma/schema.prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  username  String   @unique
  password  String
  firstName String?
  lastName  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relations
  wallet        Wallet?
  sessions      Session[]
  transactions  Transaction[]
  casinoSessions CasinoSession[]
  
  @@map("users")
}
```

**Migration Commands:**
```bash
# Create migration
npx prisma migrate dev --name add_user_verification

# Apply migrations
npx prisma migrate deploy

# Reset database
npx prisma migrate reset

# Generate client
npx prisma generate
```

### Database Seeding

**Seed Data:**
```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create test users
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      username: 'testuser',
      password: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      isEmailVerified: true
    }
  });
  
  // Create wallet
  await prisma.wallet.create({
    data: {
      userId: user.id,
      balance: 1000.00,
      currency: 'USD'
    }
  });
  
  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## API Development

### Route Development

**Route Structure:**
```typescript
// modules/auth/routes.ts
import { Router } from 'express';
import { authController } from './controllers/authController';
import { validateBody } from '../../common/middleware/validation';
import { registerSchema, loginSchema } from './types';

const router = Router();

// Public routes
router.post('/register', 
  validateBody(registerSchema),
  authController.register
);

router.post('/login',
  validateBody(loginSchema),
  authController.login
);

// Protected routes
router.get('/profile',
  authController.getProfile
);

export default router;
```

**Controller Development:**
```typescript
// controllers/authController.ts
import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { CustomError } from '../../common/middleware/errorHandler';

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const userData = req.body;
      const result = await authService.register(userData);
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.statusCode).json({
          success: false,
          error: {
            message: error.message,
            statusCode: error.statusCode
          }
        });
      }
      
      throw error;
    }
  }
};
```

### Validation

**Input Validation:**
```typescript
// types.ts
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  country: z.string().length(2, 'Country must be 2 characters')
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});
```

**Validation Middleware:**
```typescript
// common/middleware/validation.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { CustomError } from './errorHandler';

export const validateBody = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = new CustomError('Validation error', 400);
        validationError.details = error.errors;
        return next(validationError);
      }
      next(error);
    }
  };
};
```

## Debugging

### Development Debugging

**VS Code Debug Configuration:**
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug App",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/src/index.ts",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"],
      "env": {
        "NODE_ENV": "development"
      },
      "console": "integratedTerminal",
      "restart": true,
      "protocol": "inspector"
    },
    {
      "name": "Debug Tests",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["--runInBand"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

**Logging:**
```typescript
// config/logger.ts
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

export default logger;
```

### Database Debugging

**Prisma Studio:**
```bash
# Open Prisma Studio
npx prisma studio

# View database in browser
# http://localhost:5555
```

**Query Debugging:**
```typescript
// Enable query logging
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error']
});

// Debug specific query
const user = await prisma.user.findUnique({
  where: { email: 'test@example.com' },
  include: {
    wallet: true,
    sessions: true
  }
});

console.log('User query result:', user);
```

## Performance Optimization

### Code Optimization

**Database Queries:**
```typescript
// Bad - N+1 queries
const users = await prisma.user.findMany();
for (const user of users) {
  const wallet = await prisma.wallet.findUnique({
    where: { userId: user.id }
  });
}

// Good - Single query with include
const users = await prisma.user.findMany({
  include: {
    wallet: true
  }
});
```

**Caching:**
```typescript
// Redis caching
import redis from '../config/redis';

export const userService = {
  async getUserById(id: string) {
    // Check cache first
    const cached = await redis.get(`user:${id}`);
    if (cached) {
      return JSON.parse(cached);
    }
    
    // Fetch from database
    const user = await prisma.user.findUnique({
      where: { id }
    });
    
    // Cache for 1 hour
    await redis.setex(`user:${id}`, 3600, JSON.stringify(user));
    
    return user;
  }
};
```

### Memory Management

**Connection Pooling:**
```typescript
// config/database.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  },
  log: ['query', 'info', 'warn', 'error']
});

export default prisma;
```

## Code Review Guidelines

### Review Checklist

**Functionality:**
- [ ] Code works as intended
- [ ] Edge cases are handled
- [ ] Error handling is proper
- [ ] Performance is acceptable

**Code Quality:**
- [ ] Code follows style guidelines
- [ ] Functions are well-named
- [ ] Code is well-documented
- [ ] No code duplication

**Security:**
- [ ] Input validation is present
- [ ] SQL injection is prevented
- [ ] Authentication is proper
- [ ] Sensitive data is protected

**Testing:**
- [ ] Unit tests are present
- [ ] Integration tests cover the flow
- [ ] Edge cases are tested
- [ ] Test coverage is adequate

### Review Process

1. **Self Review:** Author reviews their own code
2. **Peer Review:** Another developer reviews the code
3. **Testing:** Automated tests must pass
4. **Approval:** Senior developer approves the changes
5. **Merge:** Code is merged to main branch

## Contribution Guidelines

### Getting Started

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Standards

- Follow TypeScript best practices
- Write comprehensive tests
- Document public APIs
- Follow the existing code style
- Use meaningful commit messages

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes
```

This comprehensive development guide ensures consistent, high-quality code development for the gambling backend server.
