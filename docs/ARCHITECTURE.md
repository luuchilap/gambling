# System Architecture

## Overview

The gambling backend server is built using a modular, layered architecture that follows industry best practices for scalability, maintainability, and security. The system is designed to handle high-traffic gambling operations with robust error handling, comprehensive logging, and extensive testing coverage.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Applications                      │
│  (Web App, Mobile App, Admin Dashboard, Third-party APIs)   │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTPS/WSS
┌─────────────────────▼───────────────────────────────────────┐
│                    Load Balancer                           │
│              (Nginx/HAProxy/AWS ALB)                       │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                  API Gateway                                │
│            (Rate Limiting, CORS, Security)                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                Express.js Server                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Auth      │ │   Wallet    │ │   Casino    │   ...     │
│  │  Module     │ │   Module    │ │   Module    │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                Business Logic Layer                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ Controllers │ │  Services   │ │  Utilities  │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                Data Access Layer                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Prisma    │ │    Redis     │ │   Logger    │           │
│  │    ORM      │ │   Cache      │ │   System    │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                Infrastructure Layer                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ PostgreSQL  │ │    Redis     │ │   File      │           │
│  │  Database   │ │   Cache      │ │   System    │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Core Technologies
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript 5.0+
- **Database**: PostgreSQL 13+
- **ORM**: Prisma
- **Cache**: Redis 6+
- **Testing**: Jest + Supertest

### Security & Middleware
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Rate Limiting**: express-rate-limit
- **CORS**: cors middleware
- **Security Headers**: helmet
- **Input Validation**: Zod
- **Request Logging**: Morgan

### Development Tools
- **Code Quality**: ESLint + Prettier
- **Type Checking**: TypeScript
- **Testing**: Jest with coverage
- **Documentation**: Swagger/OpenAPI
- **API Testing**: Postman Collection

## Module Architecture

### 1. Authentication Module (`/modules/auth`)

**Purpose**: Handles user authentication, registration, and session management.

**Components**:
- **Routes**: `/api/v1/auth/*`
- **Controller**: `authController.ts`
- **Service**: `authService.ts`
- **Types**: `types.ts`

**Key Features**:
- User registration with email verification
- Secure login with JWT tokens
- Password reset functionality
- Refresh token mechanism
- Account lockout protection

**Security Measures**:
- Password hashing with bcrypt
- JWT token expiration
- Rate limiting on auth endpoints
- Input validation with Zod

### 2. User Management Module (`/modules/users`)

**Purpose**: Manages user profiles and account information.

**Components**:
- **Routes**: `/api/v1/users/*`
- **Controller**: `usersController.ts`
- **Service**: `usersService.ts`
- **Types**: `types.ts`

**Key Features**:
- User profile management
- Account settings
- User search and filtering
- Profile picture uploads

### 3. Wallet Module (`/modules/wallet`)

**Purpose**: Handles financial transactions and wallet operations.

**Components**:
- **Routes**: `/api/v1/wallet/*`
- **Controller**: `walletController.ts`
- **Service**: `walletService.ts`
- **Types**: `types.ts`

**Key Features**:
- Balance inquiries
- Deposit and withdrawal operations
- Transaction history
- Balance transfers
- Financial reporting

**Security Measures**:
- Transaction validation
- Balance verification
- Audit logging
- Fraud detection

### 4. Casino Module (`/modules/casino`)

**Purpose**: Manages casino games and gaming sessions.

**Components**:
- **Routes**: `/api/v1/casino/*`
- **Controller**: `casinoController.ts`
- **Service**: `slotsService.ts`
- **Types**: `types.ts`

**Key Features**:
- Slot machine games
- Game session management
- Betting and payout calculations
- Game statistics
- Random number generation

**Security Measures**:
- Fair gaming algorithms
- Session validation
- Bet limit enforcement
- Audit trails

### 5. Session Management Module (`/modules/sessions`)

**Purpose**: Manages user sessions and authentication tokens.

**Components**:
- **Routes**: `/api/v1/sessions/*`
- **Controller**: `sessionsController.ts`
- **Service**: `sessionsService.ts`

**Key Features**:
- Active session tracking
- Session revocation
- Multi-device support
- Session analytics

### 6. Admin Module (`/modules/admin`)

**Purpose**: Administrative functions and system management.

**Components**:
- **Routes**: `/api/v1/admin/*`
- **Controller**: `adminController.ts`
- **Service**: `adminService.ts`

**Key Features**:
- User management
- System monitoring
- Financial reports
- Security audits

## Data Flow Architecture

### 1. Request Processing Flow

```
1. Client Request
   ↓
2. Load Balancer (if applicable)
   ↓
3. API Gateway (Rate Limiting, CORS)
   ↓
4. Express.js Router
   ↓
5. Authentication Middleware
   ↓
6. Input Validation Middleware
   ↓
7. Controller Layer
   ↓
8. Service Layer (Business Logic)
   ↓
9. Data Access Layer (Prisma)
   ↓
10. Database/Redis
   ↓
11. Response Processing
   ↓
12. Client Response
```

### 2. Authentication Flow

```
1. User Login Request
   ↓
2. Input Validation
   ↓
3. User Credentials Verification
   ↓
4. Password Hash Comparison
   ↓
5. JWT Token Generation
   ↓
6. Session Creation
   ↓
7. Response with Tokens
```

### 3. Transaction Processing Flow

```
1. Transaction Request
   ↓
2. Authentication Check
   ↓
3. Balance Verification
   ↓
4. Transaction Validation
   ↓
5. Database Transaction (Atomic)
   ↓
6. Balance Update
   ↓
7. Audit Log Creation
   ↓
8. Response Confirmation
```

## Database Architecture

### 1. Entity Relationship Diagram

```
User (1) ──── (1) Wallet
 │
 │ (1)
 │
 └─── (N) Session
 │
 │ (1)
 │
 └─── (N) Transaction
 │
 │ (1)
 │
 └─── (N) CasinoSession
```

### 2. Key Tables

**Users Table**:
- Primary key: `id` (UUID)
- Unique constraints: `email`, `username`
- Indexes: `email`, `username`, `createdAt`

**Wallets Table**:
- Primary key: `id` (UUID)
- Foreign key: `userId` → Users.id
- Decimal precision: `balance` (10,2)
- Indexes: `userId`

**Sessions Table**:
- Primary key: `id` (UUID)
- Foreign key: `userId` → Users.id
- Unique constraint: `token`
- Indexes: `userId`, `expiresAt`

**Transactions Table**:
- Primary key: `id` (UUID)
- Foreign key: `userId` → Users.id
- Decimal precision: `amount` (10,2)
- Indexes: `userId`, `type`, `createdAt`

**CasinoSessions Table**:
- Primary key: `id` (UUID)
- Foreign key: `userId` → Users.id
- Decimal precision: `betAmount`, `winAmount` (10,2)
- Indexes: `userId`, `gameType`, `startedAt`

## Security Architecture

### 1. Authentication & Authorization

**Multi-Layer Security**:
- JWT-based authentication
- Refresh token mechanism
- Session-based authorization
- Role-based access control

**Security Headers**:
- Helmet.js for security headers
- CORS configuration
- Rate limiting
- Input sanitization

### 2. Data Protection

**Encryption**:
- Password hashing with bcrypt
- JWT token signing
- HTTPS/TLS encryption
- Database connection encryption

**Validation**:
- Input validation with Zod
- SQL injection prevention (Prisma ORM)
- XSS protection
- CSRF protection

### 3. Monitoring & Logging

**Comprehensive Logging**:
- Request/response logging
- Error tracking
- Security event logging
- Performance monitoring

**Audit Trails**:
- User action logging
- Financial transaction logs
- Security event logs
- System access logs

## Scalability Considerations

### 1. Horizontal Scaling

**Load Balancing**:
- Multiple server instances
- Session affinity (if needed)
- Database connection pooling
- Redis clustering

**Caching Strategy**:
- Redis for session storage
- Query result caching
- API response caching
- Static asset caching

### 2. Database Optimization

**Indexing Strategy**:
- Primary key indexes
- Foreign key indexes
- Query-specific indexes
- Composite indexes

**Query Optimization**:
- Prisma query optimization
- Database connection pooling
- Query result caching
- Pagination implementation

### 3. Performance Monitoring

**Metrics Collection**:
- Response time monitoring
- Error rate tracking
- Database performance metrics
- Memory usage monitoring

**Alerting**:
- Error threshold alerts
- Performance degradation alerts
- Security event alerts
- System health alerts

## Deployment Architecture

### 1. Development Environment

```
Developer Machine
├── Node.js Runtime
├── PostgreSQL (Local/Docker)
├── Redis (Local/Docker)
└── Development Tools
    ├── TypeScript Compiler
    ├── Jest Testing
    └── ESLint/Prettier
```

### 2. Production Environment

```
Load Balancer
├── Application Servers (Multiple)
│   ├── Node.js Application
│   ├── Process Manager (PM2)
│   └── Health Checks
├── Database Cluster
│   ├── PostgreSQL Primary
│   ├── PostgreSQL Replicas
│   └── Connection Pooling
└── Cache Layer
    ├── Redis Cluster
    └── Session Storage
```

### 3. Container Architecture

```
Docker Compose
├── app (Node.js Application)
├── postgres (PostgreSQL Database)
├── redis (Redis Cache)
└── nginx (Reverse Proxy)
```

## API Design Principles

### 1. RESTful Design

**Resource-Based URLs**:
- `/api/v1/users` - User management
- `/api/v1/wallet` - Wallet operations
- `/api/v1/casino` - Casino games
- `/api/v1/sessions` - Session management

**HTTP Methods**:
- `GET` - Retrieve resources
- `POST` - Create resources
- `PUT` - Update resources
- `DELETE` - Remove resources

### 2. Response Standards

**Consistent Response Format**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

**Error Response Format**:
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "statusCode": 400,
    "details": { ... }
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### 3. Versioning Strategy

**API Versioning**:
- URL-based versioning (`/api/v1/`)
- Backward compatibility
- Deprecation notices
- Migration guides

## Testing Architecture

### 1. Test Pyramid

```
E2E Tests (Few)
├── Integration Tests (Some)
└── Unit Tests (Many)
```

### 2. Testing Strategy

**Unit Tests**:
- Service layer testing
- Utility function testing
- Business logic validation
- Mock external dependencies

**Integration Tests**:
- API endpoint testing
- Database integration
- Authentication flows
- Error handling

**End-to-End Tests**:
- Complete user workflows
- Cross-module interactions
- Performance testing
- Security testing

### 3. Test Coverage

**Target Coverage**:
- Unit tests: 90%+ coverage
- Integration tests: 80%+ coverage
- Critical paths: 100% coverage
- Error scenarios: 100% coverage

## Monitoring & Observability

### 1. Logging Strategy

**Structured Logging**:
- JSON format logs
- Correlation IDs
- Request tracing
- Error context

**Log Levels**:
- `ERROR`: System errors
- `WARN`: Warning conditions
- `INFO`: General information
- `DEBUG`: Debug information

### 2. Metrics Collection

**Application Metrics**:
- Request/response times
- Error rates
- Throughput
- Resource usage

**Business Metrics**:
- User registrations
- Transaction volumes
- Game activity
- Revenue metrics

### 3. Health Checks

**System Health**:
- Database connectivity
- Redis connectivity
- External service health
- Resource availability

**Application Health**:
- Service status
- Dependency health
- Performance metrics
- Error rates

This architecture provides a solid foundation for a scalable, secure, and maintainable gambling backend system that can handle high-traffic operations while maintaining data integrity and user security.
