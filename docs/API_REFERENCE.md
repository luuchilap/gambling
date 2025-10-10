# API Reference

## Overview

The Gambling Backend API provides a comprehensive set of endpoints for user authentication, wallet management, casino games, and session management. All endpoints follow RESTful conventions and return JSON responses.

## Base URL

```
Development: http://localhost:3000/api/v1
Production: https://api.gambling-backend.com/api/v1
```

## Authentication

The API uses JWT (JSON Web Token) authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Error Response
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

## Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

## Endpoints

### Health & Information

#### GET /health
Get server health status.

**Response:**
```json
{
  "success": true,
  "message": "Server is healthy",
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T00:00:00Z",
    "uptime": 3600
  }
}
```

#### GET /
Get API information.

**Response:**
```json
{
  "success": true,
  "message": "Gambling Backend API",
  "data": {
    "name": "Gambling Backend API",
    "version": "1.0.0",
    "description": "Comprehensive gambling backend server",
    "endpoints": {
      "auth": "/api/v1/auth",
      "wallet": "/api/v1/wallet",
      "casino": "/api/v1/casino",
      "sessions": "/api/v1/sessions"
    }
  }
}
```

## Authentication Endpoints

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "username": "johndoe123",
  "firstName": "John",
  "lastName": "Doe",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "dateOfBirth": "1990-01-01",
  "country": "US",
  "phoneNumber": "+1234567890"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_123",
      "email": "john.doe@example.com",
      "username": "johndoe123",
      "firstName": "John",
      "lastName": "Doe",
      "isEmailVerified": false,
      "createdAt": "2024-01-01T00:00:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 3600
    }
  }
}
```

### POST /auth/login
Authenticate user and get tokens.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_123",
      "email": "john.doe@example.com",
      "username": "johndoe123",
      "firstName": "John",
      "lastName": "Doe"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 3600
    }
  }
}
```

### POST /auth/refresh
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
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

### POST /auth/logout
Logout user and invalidate refresh token.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### GET /auth/profile
Get current user profile.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "user_123",
      "email": "john.doe@example.com",
      "username": "johndoe123",
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "1990-01-01",
      "country": "US",
      "phoneNumber": "+1234567890",
      "isEmailVerified": true,
      "isPhoneVerified": false,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

### PUT /auth/change-password
Change user password.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

### POST /auth/forgot-password
Send password reset email.

**Request Body:**
```json
{
  "email": "john.doe@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

### POST /auth/reset-password
Reset password with token.

**Request Body:**
```json
{
  "token": "reset_token_123",
  "newPassword": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

### POST /auth/verify-email
Verify email address.

**Request Body:**
```json
{
  "token": "verification_token_123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

## Wallet Endpoints

### GET /wallet/balance
Get wallet balance.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Balance retrieved successfully",
  "data": {
    "wallet": {
      "id": "wallet_123",
      "userId": "user_123",
      "balance": 1000.00,
      "bonusBalance": 50.00,
      "currency": "USD",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

### POST /wallet/deposit
Deposit funds into wallet.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "amount": 100.00,
  "currency": "USD",
  "paymentMethod": "credit_card"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Deposit successful",
  "data": {
    "transaction": {
      "id": "txn_123",
      "userId": "user_123",
      "type": "deposit",
      "amount": 100.00,
      "currency": "USD",
      "status": "completed",
      "paymentMethod": "credit_card",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

### POST /wallet/withdraw
Withdraw funds from wallet.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "amount": 50.00,
  "currency": "USD",
  "bankAccount": "****1234"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Withdrawal successful",
  "data": {
    "transaction": {
      "id": "txn_124",
      "userId": "user_123",
      "type": "withdrawal",
      "amount": 50.00,
      "currency": "USD",
      "status": "pending",
      "bankAccount": "****1234",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

### POST /wallet/transfer
Transfer funds to another user.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "amount": 25.00,
  "currency": "USD",
  "recipientEmail": "recipient@example.com",
  "message": "Transfer message"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Transfer successful",
  "data": {
    "transaction": {
      "id": "txn_125",
      "userId": "user_123",
      "type": "transfer",
      "amount": 25.00,
      "currency": "USD",
      "status": "completed",
      "recipientId": "user_456",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

### GET /wallet/transactions
Get transaction history.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `type` (optional): Transaction type (deposit, withdrawal, transfer, bet, win)
- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)

**Response (200):**
```json
{
  "success": true,
  "message": "Transactions retrieved successfully",
  "data": {
    "transactions": [
      {
        "id": "txn_123",
        "type": "deposit",
        "amount": 100.00,
        "currency": "USD",
        "status": "completed",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

## Casino Endpoints

### POST /casino/slots/spin
Spin the slot machine.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "betAmount": 10.00,
  "lines": 20
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Spin successful",
  "data": {
    "session": {
      "id": "session_123",
      "userId": "user_123",
      "gameType": "slots",
      "betAmount": 10.00,
      "lines": 20,
      "winAmount": 25.00,
      "symbols": [
        ["cherry", "cherry", "cherry"],
        ["bell", "bell", "bell"],
        ["seven", "seven", "seven"]
      ],
      "status": "completed",
      "startedAt": "2024-01-01T00:00:00Z",
      "completedAt": "2024-01-01T00:00:01Z"
    }
  }
}
```

### GET /casino/history
Get casino game history.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `gameType` (optional): Game type (slots, poker, blackjack)
- `status` (optional): Session status (active, completed, cancelled)
- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)

**Response (200):**
```json
{
  "success": true,
  "message": "Game history retrieved successfully",
  "data": {
    "sessions": [
      {
        "id": "session_123",
        "gameType": "slots",
        "betAmount": 10.00,
        "winAmount": 25.00,
        "status": "completed",
        "startedAt": "2024-01-01T00:00:00Z",
        "completedAt": "2024-01-01T00:00:01Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

### GET /casino/stats
Get casino statistics.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Statistics retrieved successfully",
  "data": {
    "stats": {
      "totalGames": 150,
      "totalBet": 1500.00,
      "totalWin": 1200.00,
      "averageBet": 10.00,
      "averageWin": 8.00,
      "winRate": 0.80
    }
  }
}
```

## Session Management Endpoints

### GET /sessions
Get active sessions.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Sessions retrieved successfully",
  "data": {
    "sessions": [
      {
        "id": "session_123",
        "userId": "user_123",
        "token": "jwt_token_123",
        "expiresAt": "2024-01-08T00:00:00Z",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ]
  }
}
```

### GET /sessions/:sessionId
Get specific session details.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Session retrieved successfully",
  "data": {
    "session": {
      "id": "session_123",
      "userId": "user_123",
      "token": "jwt_token_123",
      "expiresAt": "2024-01-08T00:00:00Z",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

### DELETE /sessions/:sessionId
Revoke a specific session.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Session revoked successfully",
  "data": {
    "revoked": true
  }
}
```

### POST /sessions/revoke-all
Revoke all sessions.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "All sessions revoked successfully",
  "data": {
    "count": 3
  }
}
```

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "success": false,
  "error": {
    "message": "Validation error",
    "statusCode": 400,
    "details": {
      "field": "email",
      "message": "Invalid email format"
    }
  }
}
```

#### 401 Unauthorized
```json
{
  "success": false,
  "error": {
    "message": "Authentication required",
    "statusCode": 401
  }
}
```

#### 403 Forbidden
```json
{
  "success": false,
  "error": {
    "message": "Access denied",
    "statusCode": 403
  }
}
```

#### 404 Not Found
```json
{
  "success": false,
  "error": {
    "message": "Resource not found",
    "statusCode": 404
  }
}
```

#### 429 Too Many Requests
```json
{
  "success": false,
  "error": {
    "message": "Rate limit exceeded",
    "statusCode": 429,
    "details": {
      "retryAfter": 60
    }
  }
}
```

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **General endpoints**: 100 requests per 15 minutes
- **Authentication endpoints**: 5 requests per 15 minutes
- **Wallet endpoints**: 20 requests per 15 minutes
- **Casino endpoints**: 50 requests per 15 minutes

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Pagination

List endpoints support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

**Response Format:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

## Data Models

### User
```json
{
  "id": "string",
  "email": "string",
  "username": "string",
  "firstName": "string",
  "lastName": "string",
  "dateOfBirth": "string (ISO 8601)",
  "country": "string",
  "phoneNumber": "string",
  "isEmailVerified": "boolean",
  "isPhoneVerified": "boolean",
  "isActive": "boolean",
  "createdAt": "string (ISO 8601)",
  "updatedAt": "string (ISO 8601)"
}
```

### Wallet
```json
{
  "id": "string",
  "userId": "string",
  "balance": "number (decimal)",
  "bonusBalance": "number (decimal)",
  "currency": "string",
  "createdAt": "string (ISO 8601)",
  "updatedAt": "string (ISO 8601)"
}
```

### Transaction
```json
{
  "id": "string",
  "userId": "string",
  "type": "string (deposit|withdrawal|transfer|bet|win)",
  "amount": "number (decimal)",
  "currency": "string",
  "status": "string (pending|completed|failed|cancelled)",
  "paymentMethod": "string (optional)",
  "bankAccount": "string (optional)",
  "recipientId": "string (optional)",
  "createdAt": "string (ISO 8601)"
}
```

### Session
```json
{
  "id": "string",
  "userId": "string",
  "token": "string",
  "expiresAt": "string (ISO 8601)",
  "createdAt": "string (ISO 8601)"
}
```

### CasinoSession
```json
{
  "id": "string",
  "userId": "string",
  "gameType": "string (slots|poker|blackjack)",
  "betAmount": "number (decimal)",
  "winAmount": "number (decimal)",
  "symbols": "array (optional)",
  "status": "string (active|completed|cancelled)",
  "startedAt": "string (ISO 8601)",
  "completedAt": "string (ISO 8601, optional)"
}
```

## SDK Examples

### JavaScript/Node.js
```javascript
const axios = require('axios');

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

// Get wallet balance
const getBalance = async () => {
  const response = await api.get('/wallet/balance');
  return response.data;
};
```

### Python
```python
import requests

class GamblingAPI:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})
    
    def set_token(self, token):
        self.session.headers.update({'Authorization': f'Bearer {token}'})
    
    def login(self, email, password):
        response = self.session.post(f'{self.base_url}/auth/login', 
                                   json={'email': email, 'password': password})
        return response.json()
    
    def get_balance(self):
        response = self.session.get(f'{self.base_url}/wallet/balance')
        return response.json()

# Usage
api = GamblingAPI('http://localhost:3000/api/v1')
login_response = api.login('user@example.com', 'password')
api.set_token(login_response['data']['tokens']['accessToken'])
balance = api.get_balance()
```

## Testing

### Postman Collection
A complete Postman collection is available at `postman/Gambling-Backend-API.postman_collection.json` with all endpoints pre-configured.

### cURL Examples
```bash
# Health check
curl -X GET http://localhost:3000/api/v1/health

# Register user
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"testuser","firstName":"Test","lastName":"User","password":"password123","confirmPassword":"password123","dateOfBirth":"1990-01-01","country":"US"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get balance (with token)
curl -X GET http://localhost:3000/api/v1/wallet/balance \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

This comprehensive API reference provides all the information needed to integrate with the gambling backend server.
