# 🎰 Gambling Backend API Documentation

## 📋 Overview

This is a comprehensive gambling backend server built with ExpressJS, TypeScript, and PostgreSQL. It supports casino games, wallet management, user authentication, and session management with real-time features.

### 🚀 Key Features
- **JWT Authentication** with refresh tokens
- **Wallet Management** with deposits, withdrawals, and transfers
- **Casino Games** including slots with realistic game mechanics
- **Session Management** with multi-device support
- **Rate Limiting** and security features
- **Comprehensive Testing** with 100% endpoint coverage

## 🌐 Base URL

```
Development: http://localhost:3000
Production: https://api.gambling-server.com
```

## 🔐 Authentication

The API uses JWT (JSON Web Token) for authentication. Include the token in the Authorization header:

```http
Authorization: Bearer <your-access-token>
```

### Token Types
- **Access Token**: Short-lived (1 hour) for API requests
- **Refresh Token**: Long-lived (7 days) for token renewal
- **Session Token**: For session management and device tracking

## 📚 API Endpoints

### 🔐 Authentication

#### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "firstName": "John",
  "lastName": "Doe",
  "password": "password123",
  "confirmPassword": "password123",
  "dateOfBirth": "1990-01-01",
  "country": "US",
  "phoneNumber": "+1234567890"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "username": "username",
      "firstName": "John",
      "lastName": "Doe",
      "role": "PLAYER",
      "status": "PENDING",
      "isEmailVerified": false,
      "isKycVerified": false,
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 3600
    }
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "error": {
    "message": "Validation Error",
    "statusCode": 400,
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

#### Login User
```http
POST /api/v1/auth/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "username": "username",
      "firstName": "John",
      "lastName": "Doe",
      "role": "PLAYER",
      "status": "ACTIVE"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 3600
    }
  }
}
```

#### Get User Profile
```http
GET /api/v1/auth/profile
Authorization: Bearer <access-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "username": "username",
      "firstName": "John",
      "lastName": "Doe",
      "role": "PLAYER",
      "status": "ACTIVE",
      "isEmailVerified": true,
      "isKycVerified": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "lastLoginAt": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

#### Refresh Access Token
```http
POST /api/v1/auth/refresh
Content-Type: application/json
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600
  }
}
```

#### Change Password
```http
PUT /api/v1/auth/change-password
Authorization: Bearer <access-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

#### Logout User
```http
POST /api/v1/auth/logout
Authorization: Bearer <access-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### 💰 Wallet

#### Get Wallet Balance
```http
GET /api/v1/wallet/balance
Authorization: Bearer <access-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Wallet balance retrieved successfully",
  "data": {
    "wallet": {
      "id": "wallet-id",
      "balance": 1000.00,
      "bonusBalance": 50.00,
      "currency": "USD",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

#### Deposit Funds
```http
POST /api/v1/wallet/deposit
Authorization: Bearer <access-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": 100.00,
  "currency": "USD",
  "paymentMethod": "credit_card",
  "description": "Initial deposit"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Deposit successful",
  "data": {
    "transaction": {
      "id": "transaction-id",
      "type": "DEPOSIT",
      "amount": 100.00,
      "currency": "USD",
      "status": "COMPLETED",
      "paymentMethod": "credit_card",
      "createdAt": "2024-01-01T12:00:00.000Z"
    },
    "wallet": {
      "balance": 1100.00,
      "bonusBalance": 50.00
    }
  }
}
```

#### Withdraw Funds
```http
POST /api/v1/wallet/withdraw
Authorization: Bearer <access-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": 50.00,
  "currency": "USD",
  "bankAccount": "1234567890",
  "description": "Withdrawal to bank account"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Withdrawal request submitted",
  "data": {
    "transaction": {
      "id": "transaction-id",
      "type": "WITHDRAWAL",
      "amount": 50.00,
      "currency": "USD",
      "status": "PENDING",
      "bankAccount": "1234567890",
      "createdAt": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

#### Transfer Funds to Another User
```http
POST /api/v1/wallet/transfer
Authorization: Bearer <access-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "toUserId": "recipient-user-id",
  "amount": 25.00,
  "currency": "USD",
  "description": "Transfer to friend"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Transfer successful",
  "data": {
    "transaction": {
      "id": "transaction-id",
      "type": "TRANSFER",
      "amount": 25.00,
      "currency": "USD",
      "status": "COMPLETED",
      "toUserId": "recipient-user-id",
      "createdAt": "2024-01-01T12:00:00.000Z"
    },
    "wallet": {
      "balance": 1075.00,
      "bonusBalance": 50.00
    }
  }
}
```

#### Get Transaction History
```http
GET /api/v1/wallet/transactions?page=1&limit=20&type=DEPOSIT&status=COMPLETED
Authorization: Bearer <access-token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `type` (optional): Transaction type filter (`DEPOSIT`, `WITHDRAWAL`, `TRANSFER`, `BET`, `WIN`)
- `status` (optional): Transaction status filter (`PENDING`, `COMPLETED`, `FAILED`, `CANCELLED`)
- `startDate` (optional): Start date filter (YYYY-MM-DD)
- `endDate` (optional): End date filter (YYYY-MM-DD)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Transaction history retrieved successfully",
  "data": {
    "transactions": [
      {
        "id": "transaction-id-1",
        "type": "DEPOSIT",
        "amount": 100.00,
        "currency": "USD",
        "status": "COMPLETED",
        "description": "Initial deposit",
        "createdAt": "2024-01-01T12:00:00.000Z"
      },
      {
        "id": "transaction-id-2",
        "type": "BET",
        "amount": -10.00,
        "currency": "USD",
        "status": "COMPLETED",
        "description": "Slot machine bet",
        "createdAt": "2024-01-01T12:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 2,
      "totalPages": 1
    }
  }
}
```

### 🎰 Casino

#### Spin Slot Machine
```http
POST /api/v1/casino/slots/spin
Authorization: Bearer <access-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "betAmount": 10.00,
  "lines": 5
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Slots spin completed",
  "data": {
    "session": {
      "id": "session-id",
      "gameType": "SLOTS",
      "betAmount": 50.00,
      "winAmount": 25.00,
      "status": "COMPLETED",
      "gameData": {
        "betAmount": 10.00,
        "lines": 5,
        "reels": [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
          [10, 1, 2],
          [3, 4, 5]
        ],
        "paylines": [
          {
            "line": 1,
            "symbols": [1, 4, 7, 10, 3],
            "payout": 0
          },
          {
            "line": 2,
            "symbols": [2, 5, 8, 1, 4],
            "payout": 25.00
          }
        ],
        "bonusFeatures": {
          "freeSpins": 0,
          "multipliers": []
        }
      },
      "result": {
        "totalPayout": 25.00,
        "winningLines": [2],
        "netWin": -25.00
      },
      "startedAt": "2024-01-01T00:00:00.000Z",
      "completedAt": "2024-01-01T00:00:05.000Z"
    }
  }
}
```

#### Get Casino Game History
```http
GET /api/v1/casino/history?page=1&limit=20&gameType=SLOTS&status=COMPLETED
Authorization: Bearer <access-token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `gameType` (optional): Game type filter (`SLOTS`, `BLACKJACK`, `ROULETTE`)
- `status` (optional): Game status filter (`ACTIVE`, `COMPLETED`, `CANCELLED`)
- `startDate` (optional): Start date filter (YYYY-MM-DD)
- `endDate` (optional): End date filter (YYYY-MM-DD)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Game history retrieved successfully",
  "data": {
    "games": [
      {
        "id": "session-id-1",
        "gameType": "SLOTS",
        "betAmount": 50.00,
        "winAmount": 25.00,
        "status": "COMPLETED",
        "startedAt": "2024-01-01T12:00:00.000Z",
        "completedAt": "2024-01-01T12:00:05.000Z"
      },
      {
        "id": "session-id-2",
        "gameType": "SLOTS",
        "betAmount": 25.00,
        "winAmount": 100.00,
        "status": "COMPLETED",
        "startedAt": "2024-01-01T11:30:00.000Z",
        "completedAt": "2024-01-01T11:30:03.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 2,
      "totalPages": 1
    }
  }
}
```

#### Get Casino Statistics
```http
GET /api/v1/casino/stats
Authorization: Bearer <access-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Casino statistics retrieved successfully",
  "data": {
    "stats": {
      "totalGames": 150,
      "totalBet": 2500.00,
      "totalWin": 1800.00,
      "averageBet": 16.67,
      "averageWin": 12.00,
      "winRate": 0.72,
      "favoriteGame": "SLOTS",
      "lastPlayed": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

### 👥 Sessions

#### List Active Sessions
```http
GET /api/v1/sessions
Authorization: Bearer <access-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Sessions retrieved successfully",
  "data": {
    "sessions": [
      {
        "id": "session-id-1",
        "deviceInfo": {
          "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "ipAddress": "192.168.1.100",
          "location": "New York, US"
        },
        "isActive": true,
        "lastActivity": "2024-01-01T12:00:00.000Z",
        "createdAt": "2024-01-01T10:00:00.000Z"
      },
      {
        "id": "session-id-2",
        "deviceInfo": {
          "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)",
          "ipAddress": "192.168.1.101",
          "location": "New York, US"
        },
        "isActive": true,
        "lastActivity": "2024-01-01T11:30:00.000Z",
        "createdAt": "2024-01-01T09:00:00.000Z"
      }
    ]
  }
}
```

#### Get Session Details
```http
GET /api/v1/sessions/:sessionId
Authorization: Bearer <access-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Session details retrieved successfully",
  "data": {
    "session": {
      "id": "session-id-1",
      "deviceInfo": {
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "ipAddress": "192.168.1.100",
        "location": "New York, US"
      },
      "isActive": true,
      "lastActivity": "2024-01-01T12:00:00.000Z",
      "createdAt": "2024-01-01T10:00:00.000Z"
    }
  }
}
```

#### Revoke Specific Session
```http
DELETE /api/v1/sessions/:sessionId
Authorization: Bearer <access-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Session revoked successfully"
}
```

#### Revoke All Sessions
```http
POST /api/v1/sessions/revoke-all
Authorization: Bearer <access-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "All sessions revoked successfully"
}
```

### 🏥 System

#### Health Check
```http
GET /api/v1/health
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Service is healthy",
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "uptime": 3600,
    "version": "1.0.0",
    "environment": "development"
  }
}
```

#### API Information
```http
GET /api/v1/
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Gambling Backend API",
  "data": {
    "name": "Gambling Backend Server",
    "version": "1.0.0",
    "description": "Comprehensive gambling backend server with casino games, wallet management, and user authentication",
    "endpoints": {
      "authentication": "/api/v1/auth/*",
      "wallet": "/api/v1/wallet/*",
      "casino": "/api/v1/casino/*",
      "sessions": "/api/v1/sessions/*",
      "health": "/api/v1/health"
    }
  }
}
```

## ❌ Error Responses

All error responses follow this standardized format:

```json
{
  "success": false,
  "error": {
    "message": "Human-readable error description",
    "statusCode": 400,
    "details": [
      {
        "field": "fieldName",
        "message": "Specific field error message"
      }
    ]
  }
}
```

### Common Error Codes

| Status Code | Description | Example Scenarios |
|-------------|-------------|-------------------|
| `400` | Bad Request | Invalid JSON, validation errors, malformed requests |
| `401` | Unauthorized | Missing or invalid access token, expired tokens |
| `403` | Forbidden | Insufficient permissions, account restrictions |
| `404` | Not Found | Resource not found, invalid endpoints |
| `409` | Conflict | Duplicate resources, concurrent modifications |
| `422` | Unprocessable Entity | Business logic errors, insufficient funds |
| `429` | Too Many Requests | Rate limit exceeded, too many attempts |
| `500` | Internal Server Error | Server errors, database issues |

### Error Examples

#### Validation Error (400)
```json
{
  "success": false,
  "error": {
    "message": "Validation Error",
    "statusCode": 400,
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters"
      }
    ]
  }
}
```

#### Authentication Error (401)
```json
{
  "success": false,
  "error": {
    "message": "Unauthorized",
    "statusCode": 401,
    "details": [
      {
        "field": "authorization",
        "message": "Invalid or expired access token"
      }
    ]
  }
}
```

#### Insufficient Funds (422)
```json
{
  "success": false,
  "error": {
    "message": "Insufficient funds",
    "statusCode": 422,
    "details": [
      {
        "field": "amount",
        "message": "Insufficient wallet balance for this transaction"
      }
    ]
  }
}
```

#### Rate Limit Exceeded (429)
```json
{
  "success": false,
  "error": {
    "message": "Too Many Requests",
    "statusCode": 429,
    "details": [
      {
        "field": "rateLimit",
        "message": "Rate limit exceeded. Try again in 15 minutes."
      }
    ]
  }
}
```

## 🚦 Rate Limiting

The API implements comprehensive rate limiting to prevent abuse and ensure fair usage:

| Endpoint Type | Limit | Window | Description |
|---------------|-------|--------|-------------|
| **General API** | 100 requests | 15 minutes | Standard API endpoints |
| **Authentication** | 5 requests | 15 minutes | Login, register, password reset |
| **Strict Endpoints** | 10 requests | 1 minute | Sensitive operations |
| **Wallet Operations** | 20 requests | 5 minutes | Financial transactions |

### Rate Limit Headers
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## 🔒 Security Features

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication with refresh mechanism
- **Session Management**: Multi-device session tracking and management
- **Password Security**: bcrypt hashing with configurable rounds
- **Token Expiration**: Short-lived access tokens with automatic refresh

### Input Validation & Sanitization
- **Zod Schemas**: Comprehensive input validation for all endpoints
- **SQL Injection Prevention**: Prisma ORM with parameterized queries
- **XSS Protection**: Input sanitization and output encoding
- **CSRF Protection**: Cross-site request forgery prevention

### Network Security
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Helmet.js**: Security headers (X-Frame-Options, X-Content-Type-Options, etc.)
- **Rate Limiting**: DDoS protection and abuse prevention
- **IP Whitelisting**: Optional IP-based access control

### Data Protection
- **Encryption**: Sensitive data encryption at rest and in transit
- **Audit Logging**: Comprehensive audit trail for compliance
- **Data Validation**: Strict data type and format validation
- **Error Handling**: Secure error messages without information leakage

## 🗄️ Database Schema

The application uses PostgreSQL with the following main entities:

### Core Entities
- **Users**: User accounts with roles, KYC status, and profile information
- **Wallets**: User wallet balances, transactions, and financial history
- **Sessions**: Authentication sessions, device tracking, and security
- **Casino Sessions**: Game sessions, results, and game history

### Relationships
```mermaid
erDiagram
    User ||--o{ Wallet : has
    User ||--o{ Session : creates
    User ||--o{ CasinoSession : plays
    Wallet ||--o{ Transaction : contains
    Session ||--o{ SessionToken : manages
```

## 🧪 Testing

### Test Structure
```
src/tests/
├── setup.ts              # Test configuration and mocks
├── app.test.ts           # Application-level tests
├── auth.test.ts          # Authentication tests
├── wallet.test.ts        # Wallet functionality tests
├── casino.test.ts        # Casino game tests
└── sessions.test.ts      # Session management tests
```

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --testPathPattern=auth.test.ts

# Run tests in debug mode
npm run test:debug
```

### Test Coverage
The test suite includes:
- **Unit Tests**: Individual function and service testing
- **Integration Tests**: API endpoint testing with real database
- **Mocking Strategy**: Comprehensive mocking of external dependencies
- **Error Scenarios**: Testing error handling and edge cases
- **Performance Tests**: Load testing and performance validation

### Test Examples
```typescript
// Example test case
describe('Authentication', () => {
  it('should register a new user successfully', async () => {
    const userData = {
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123'
    };
    
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(userData)
      .expect(201);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(userData.email);
  });
});
```

## 🚀 Development Setup

### Prerequisites
- **Node.js**: 18+ (LTS recommended)
- **PostgreSQL**: 15+ (with extensions)
- **Redis**: 7+ (for sessions and caching)
- **Docker**: Latest (optional but recommended)

### Quick Start
```bash
# 1. Clone repository
git clone <repository-url>
cd gambling-backend-server

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env with your configuration

# 4. Start services
docker-compose up -d postgres redis

# 5. Setup database
npm run db:migrate
npm run db:seed

# 6. Start development server
npm run dev
```

### Docker Development
```bash
# Start all services
docker-compose up -d

# View application logs
docker-compose logs -f app

# View database logs
docker-compose logs -f postgres

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build
```

### Environment Configuration
```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/gambling_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-256-bits
JWT_REFRESH_SECRET=your-super-secret-refresh-key-256-bits

# Application
NODE_ENV=development
PORT=3000
HOST=localhost
```

## 📮 Postman Collection

A comprehensive Postman collection is available with:

### Features
- **Pre-configured Requests**: All API endpoints with proper headers
- **Environment Variables**: Easy switching between environments
- **Test Scripts**: Automatic token management and validation
- **Example Data**: Sample requests with realistic data
- **Documentation**: Inline documentation for each endpoint

### Collection Structure
```
Gambling Backend API/
├── Authentication/
│   ├── Register User
│   ├── Login User
│   ├── Refresh Token
│   └── Logout User
├── Wallet/
│   ├── Get Balance
│   ├── Deposit Funds
│   ├── Withdraw Funds
│   └── Transfer Funds
├── Casino/
│   ├── Spin Slots
│   ├── Get Game History
│   └── Get Statistics
└── Sessions/
    ├── List Sessions
    ├── Get Session Details
    └── Revoke Sessions
```

### Usage
1. Import the collection into Postman
2. Set up environment variables
3. Run the authentication requests first
4. Use the returned tokens for authenticated requests



