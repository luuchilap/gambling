# Gambling Backend API Documentation

## Overview

This is a comprehensive gambling backend server built with ExpressJS, TypeScript, and PostgreSQL. It supports casino games, sports betting, and poker rooms with real-time features.

## Base URL

```
http://localhost:3000
```

## Authentication

The API uses JWT (JSON Web Token) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-access-token>
```

## API Endpoints

### Authentication

#### Register User
```http
POST /api/v1/auth/register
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

**Response:**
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
      "isKycVerified": false
    },
    "tokens": {
      "accessToken": "jwt-access-token",
      "refreshToken": "jwt-refresh-token",
      "expiresIn": 900
    }
  }
}
```

#### Login User
```http
POST /api/v1/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/v1/auth/profile
```

**Headers:**
```
Authorization: Bearer <access-token>
```

#### Refresh Token
```http
POST /api/v1/auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "jwt-refresh-token"
}
```

#### Logout
```http
POST /api/v1/auth/logout
```

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "refreshToken": "jwt-refresh-token"
}
```

### Wallet

#### Get Balance
```http
GET /api/v1/wallet/balance
```

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:**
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
      "isActive": true
    }
  }
}
```

#### Deposit Funds
```http
POST /api/v1/wallet/deposit
```

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "amount": 100,
  "currency": "USD",
  "paymentMethod": "credit_card"
}
```

#### Withdraw Funds
```http
POST /api/v1/wallet/withdraw
```

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "amount": 50,
  "currency": "USD",
  "bankAccount": "1234567890"
}
```

#### Transfer Funds
```http
POST /api/v1/wallet/transfer
```

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "toUserId": "recipient-user-id",
  "amount": 25,
  "currency": "USD",
  "description": "Transfer to friend"
}
```

#### Get Transaction History
```http
GET /api/v1/wallet/transactions
```

**Headers:**
```
Authorization: Bearer <access-token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)
- `type` (optional): Transaction type filter
- `status` (optional): Transaction status filter
- `startDate` (optional): Start date filter (YYYY-MM-DD)
- `endDate` (optional): End date filter (YYYY-MM-DD)

### Casino

#### Spin Slots
```http
POST /api/v1/casino/slots/spin
```

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "betAmount": 10,
  "lines": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Slots spin completed",
  "data": {
    "session": {
      "id": "session-id",
      "gameType": "SLOTS",
      "betAmount": 50,
      "winAmount": 25,
      "status": "COMPLETED",
      "gameData": {
        "betAmount": 10,
        "lines": 5,
        "reels": [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 1, 2], [3, 4, 5]],
        "paylines": [
          {
            "line": 1,
            "symbols": [1, 4, 7, 10, 3],
            "payout": 0
          }
        ],
        "bonusFeatures": {
          "freeSpins": 0,
          "multipliers": []
        }
      },
      "result": {
        "totalPayout": 25,
        "winningLines": []
      },
      "startedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### Get Game History
```http
GET /api/v1/casino/history
```

**Headers:**
```
Authorization: Bearer <access-token>
```

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "statusCode": 400
  }
}
```

### Common Error Codes

- `400` - Bad Request (validation errors, invalid input)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource not found)
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **General endpoints**: 100 requests per 15 minutes
- **Authentication endpoints**: 5 requests per 15 minutes
- **Strict endpoints**: 10 requests per minute

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: All inputs are validated using Zod schemas
- **Rate Limiting**: Prevents abuse and DDoS attacks
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet Security**: Security headers for protection
- **SQL Injection Prevention**: Prisma ORM with parameterized queries
- **XSS Protection**: Input sanitization and validation

## Database Schema

The application uses PostgreSQL with the following main entities:

- **Users**: User accounts with roles and KYC status
- **Wallets**: User wallet balances and transactions
- **Sessions**: Authentication sessions and tokens
- **Casino Sessions**: Game sessions and results
- **Sports Events**: Sports betting events and markets
- **Poker Rooms**: Poker game rooms and tables
- **Audit Logs**: System audit trail for compliance

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Coverage

The test suite includes:
- Unit tests for all services and utilities
- Integration tests for API endpoints
- End-to-end tests for complete user journeys
- Performance tests for load testing

## Development Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd gambling-backend-server
   npm install
   ```

2. **Environment setup**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Database setup**
   ```bash
   # Start services
   docker-compose up -d postgres redis
   
   # Run migrations
   npm run db:migrate
   
   # Seed database
   npm run db:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

### Docker Setup

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

## Postman Collection

A comprehensive Postman collection is available at `postman/Gambling-Backend-API.postman_collection.json` with:

- Pre-configured requests for all endpoints
- Environment variables for easy testing
- Test scripts for automatic token management
- Example requests with sample data

## Future Enhancements

- OAuth2 integration (Google, Facebook)
- Sports betting module
- Poker room management
- Real-time WebSocket features
- Admin dashboard APIs
- Advanced reporting and analytics
- Payment gateway integration
- Mobile push notifications
- Multi-language support
