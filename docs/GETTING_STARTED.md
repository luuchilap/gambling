# Getting Started Guide

## Overview

This is a comprehensive gambling backend server built with Express.js, TypeScript, and PostgreSQL. The system provides a complete API for user authentication, wallet management, casino games, and session management.

## Prerequisites

### System Requirements
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 8.0.0 or higher
- **PostgreSQL**: Version 13 or higher
- **Redis**: Version 6 or higher (optional, for caching)
- **Docker**: Version 20.10 or higher (optional, for containerized setup)

### Development Tools
- **TypeScript**: Version 5.0 or higher
- **Jest**: For testing
- **Prisma**: For database management
- **ESLint & Prettier**: For code quality

## Installation

### Option 1: Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gambling-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```

4. **Configure environment variables**
   Edit `.env` file with your configuration:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/gambling_db"
   
   # Redis (optional)
   REDIS_URL="redis://localhost:6379"
   
   # JWT Secrets
   JWT_SECRET="your-super-secret-jwt-key"
   JWT_REFRESH_SECRET="your-super-secret-refresh-key"
   SESSION_SECRET="your-session-secret"
   
   # Security
   BCRYPT_ROUNDS=12
   
   # Server
   PORT=3000
   HOST=localhost
   NODE_ENV=development
   
   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

5. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run database migrations
   npx prisma migrate dev
   
   # Seed the database (optional)
   npx prisma db seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

### Option 2: Docker Setup

1. **Build and start services**
   ```bash
   docker-compose up -d
   ```

2. **Run database migrations**
   ```bash
   docker-compose exec app npx prisma migrate dev
   ```

3. **Seed the database**
   ```bash
   docker-compose exec app npx prisma db seed
   ```

## First-Time Setup

### 1. Database Setup

The application uses PostgreSQL with Prisma ORM. The database schema includes:

- **Users**: User accounts and profiles
- **Sessions**: User authentication sessions
- **Wallets**: User wallet balances and transactions
- **CasinoSessions**: Casino game sessions
- **Transactions**: Financial transaction history

### 2. Environment Configuration

#### Required Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | - | Yes |
| `JWT_SECRET` | JWT signing secret | - | Yes |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | - | Yes |
| `SESSION_SECRET` | Session secret | - | Yes |
| `BCRYPT_ROUNDS` | Bcrypt salt rounds | 12 | No |
| `PORT` | Server port | 3000 | No |
| `HOST` | Server host | localhost | No |
| `NODE_ENV` | Environment | development | No |

#### Optional Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REDIS_URL` | Redis connection string | - |
| `JWT_EXPIRES_IN` | JWT expiration time | 1h |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration | 7d |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |

### 3. Database Schema

The application uses the following main entities:

```sql
-- Users table
CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT UNIQUE NOT NULL,
  "username" TEXT UNIQUE NOT NULL,
  "password" TEXT NOT NULL,
  "firstName" TEXT,
  "lastName" TEXT,
  "dateOfBirth" TIMESTAMP,
  "phoneNumber" TEXT,
  "isEmailVerified" BOOLEAN DEFAULT false,
  "isPhoneVerified" BOOLEAN DEFAULT false,
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Wallets table
CREATE TABLE "Wallet" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "balance" DECIMAL(10,2) DEFAULT 0.00,
  "currency" TEXT DEFAULT 'USD',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table
CREATE TABLE "Session" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "token" TEXT UNIQUE NOT NULL,
  "expiresAt" TIMESTAMP NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Quick Start

### 1. Start the Server

```bash
# Development mode with hot reload
npm run dev

# Production mode
npm start

# Build the project
npm run build
```

### 2. Test the API

The server will start on `http://localhost:3000` (or your configured port).

**Health Check:**
```bash
curl http://localhost:3000/api/v1/health
```

**API Information:**
```bash
curl http://localhost:3000/api/v1
```

### 3. Run Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --testPathPattern=auth.test.ts

# Run tests in watch mode
npm run test:watch
```

## Common Issues and Solutions

### 1. Database Connection Issues

**Problem**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**: 
- Ensure PostgreSQL is running
- Check your `DATABASE_URL` in `.env`
- Verify database credentials

### 2. Port Already in Use

**Problem**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solution**:
- Change the `PORT` in your `.env` file
- Kill the process using the port: `lsof -ti:3000 | xargs kill -9`

### 3. Prisma Client Issues

**Problem**: `Error: PrismaClient is not defined`

**Solution**:
```bash
npx prisma generate
npm run build
```

### 4. Environment Variables Not Loading

**Problem**: Environment variables are undefined

**Solution**:
- Ensure `.env` file is in the root directory
- Check variable names match exactly
- Restart the development server

## Development Workflow

### 1. Code Structure

```
src/
├── common/           # Shared utilities and middleware
├── config/           # Configuration files
├── modules/          # Feature modules
│   ├── auth/         # Authentication
│   ├── users/        # User management
│   ├── wallet/       # Wallet operations
│   ├── casino/       # Casino games
│   └── sessions/     # Session management
├── tests/            # Test files
└── index.ts          # Application entry point
```

### 2. Adding New Features

1. Create a new module in `src/modules/`
2. Add routes, controllers, and services
3. Update the main router in `src/index.ts`
4. Write tests for the new functionality
5. Update API documentation

### 3. Database Changes

1. Update the Prisma schema in `prisma/schema.prisma`
2. Create a migration: `npx prisma migrate dev --name <migration-name>`
3. Update the Prisma client: `npx prisma generate`
4. Update tests if needed

## Next Steps

- Read the [Architecture Guide](ARCHITECTURE.md) for system design details
- Check the [API Reference](API_REFERENCE.md) for endpoint documentation
- Review the [Testing Guide](TESTING_GUIDE.md) for testing best practices
- See [Deployment Guide](DEPLOYMENT.md) for production setup

## Support

For issues and questions:
- Check the [Troubleshooting Guide](TROUBLESHOOTING.md)
- Review the [Development Guide](DEVELOPMENT.md)
- Consult the [Security Guide](SECURITY.md)
