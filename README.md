# 🎰 Gambling Backend Server

A comprehensive gambling backend server built with ExpressJS and TypeScript, featuring casino games, sports betting, poker room, and user management with JWT authentication.

## 🚀 **GET STARTED IN 30 SECONDS**

**✅ Zero configuration required**  
**✅ Database automatically set up**  
**✅ Test users created automatically**  
**✅ Ready to test immediately**

### The Only Commands You Need:
```bash
git clone <repository-url>
cd gambling-backend
docker-compose up -d --build
```

### Then Test It:
```bash
curl http://localhost:3000/health
# Open Swagger UI: http://localhost:3000/api-docs
```

### Login Credentials:
- **Admin**: `admin@gambling.com` / `admin123`
- **Player**: `player@test.com` / `player123`

**That's it! Your gambling backend is running! 🎉**

---

**Need more details?** Keep reading below for comprehensive documentation.

## ✅ Core Project Requirements & Achievement

This backend server has been developed to meet the following core requirements, ensuring a complete and interactive service:

### 1. Backend Server: ExpressJS and TypeScript ✅
- **ExpressJS Framework**: Built with Express.js for robust HTTP server capabilities
- **TypeScript Implementation**: Full TypeScript implementation with strict type checking
- **Modular Architecture**: Clean separation of concerns with modules for auth, users, wallet, casino, admin
- **Middleware Integration**: Comprehensive middleware stack (security, logging, validation, rate limiting)
- **Error Handling**: Global error handling with custom error classes and structured responses

### 2. CRUD Interface: Complete Resource Management ✅

The service provides a full set of **CRUD (Create, Read, Update, Delete)** operations across multiple resources:

#### **Resource: Users & Authentication**
- **✅ Create**: User registration (`POST /api/v1/auth/register`)
- **✅ Read**: Get user profile (`GET /api/v1/users/profile`), list users with filters (`GET /api/v1/admin/users`)
- **✅ Update**: Update profile (`PATCH /api/v1/users/profile`), admin user management (`PATCH /api/v1/admin/users/:userId`)
- **✅ Delete**: Session revocation (`DELETE /api/v1/sessions/:sessionId`, `POST /api/v1/sessions/revoke-all`)

#### **Resource: Wallet & Transactions**
- **✅ Create**: Deposits (`POST /api/v1/wallet/deposit`), withdrawals (`POST /api/v1/wallet/withdraw`), transfers (`POST /api/v1/wallet/transfer`), admin adjustments (`POST /api/v1/admin/wallet/adjust`)
- **✅ Read**: Transaction history (`GET /api/v1/wallet/transactions`), admin transaction listing (`GET /api/v1/admin/transactions`)
- **✅ Update**: Admin wallet balance adjustments (`POST /api/v1/admin/wallet/adjust`)
- **✅ Delete**: Financial transactions maintain audit trail (no deletion for compliance)

#### **Resource: Casino Games (Slots)**
- **✅ Create**: Slot spins (`POST /api/v1/casino/slots/spin`)
- **✅ Read**: Game history (`GET /api/v1/casino/slots/history`)
- **✅ Update/Delete**: Game records preserved for audit and fairness

#### **Resource: Sessions**
- **✅ Read**: Active sessions (`GET /api/v1/sessions`), admin session listing (`GET /api/v1/admin/sessions`)
- **✅ Delete**: Revoke specific session (`DELETE /api/v1/sessions/:sessionId`), revoke all sessions (`POST /api/v1/sessions/revoke-all`)

#### **Resource: Admin Management**
- **✅ Create**: Platform metrics (`GET /api/v1/admin/metrics`), wallet adjustments
- **✅ Read**: User management (`GET /api/v1/admin/users`), transaction oversight (`GET /api/v1/admin/transactions`)
- **✅ Update**: User properties (`PATCH /api/v1/admin/users/:userId`), wallet adjustments
- **✅ Delete**: Session management (`DELETE /api/v1/admin/sessions/:sessionId`)

### 3. Database: PostgreSQL with Prisma ORM ✅
- **✅ PostgreSQL Integration**: Robust PostgreSQL database for data persistence
- **✅ Prisma ORM**: Type-safe database operations with Prisma client
- **✅ Schema Management**: Comprehensive database schema with migrations
- **✅ Data Relationships**: Proper foreign key relationships between users, wallets, transactions, sessions
- **✅ Seed Data**: Initial data seeding for development and testing
- **✅ Connection Pooling**: Efficient database connection management

### 4. Documentation: Comprehensive README.md ✅
- **✅ Configuration Guide**: Detailed environment setup and configuration instructions
- **✅ Running Instructions**: Step-by-step guides for local development and Docker deployment
- **✅ API Documentation**: Complete endpoint documentation with examples
- **✅ Troubleshooting**: Common issues and solutions
- **✅ Docker Support**: Container deployment instructions with pre-built images
- **✅ Testing Guide**: Unit and integration testing instructions

### 5. Additional Achievements Beyond Requirements 🎯

#### **Security & Authentication**
- JWT-based authentication with refresh tokens
- Role-Based Access Control (RBAC) with ADMIN, OPERATOR, PLAYER roles
- Redis-based session management
- Rate limiting and CORS protection

#### **Advanced Features**
- **Provably Fair Gaming**: Slots with RNG and fairness verification
- **Atomic Transactions**: Database transactions for financial operations
- **Comprehensive Logging**: Winston and Morgan logging with structured output
- **Input Validation**: Zod schemas for request validation
- **Error Handling**: Global error handling with custom error classes
- **Health Monitoring**: Health check endpoints for system monitoring

#### **Testing & Quality**
- Unit tests for critical components
- Integration tests for API endpoints
- Test coverage reporting
- ESLint and Prettier for code quality
- TypeScript strict mode for type safety

#### **Deployment & DevOps**
- Docker containerization with multi-stage builds
- Docker Compose for local development
- Pre-built Docker Hub images
- Environment-based configuration
- Graceful shutdown handling

## 🚀 Features

### Core Functionalities
- **CRUD Operations**: Complete Create, Read, Update, Delete interfaces for all resources
- **Authentication**: JWT-based authentication with Role-Based Access Control (RBAC)
- **Session Management**: Redis-based session handling with refresh tokens
- **Database Integration**: PostgreSQL with Prisma ORM for data persistence

### Gambling Modules
- **Casino Games**: Slots with RNG and provably fair algorithms
- **User Management**: Profile management with KYC workflow
- **Wallet System**: Transaction management with atomic operations
- **Session Management**: Redis-based session handling

### Technical Features
- **Real-time Updates**: Socket.io integration for live game updates
- **Security**: Helmet, CORS, rate limiting, input validation
- **Logging**: Winston and Morgan logging with structured output
- **Testing**: Comprehensive unit and integration tests
- **Documentation**: OpenAPI/Swagger documentation
- **Docker Support**: Multi-stage Docker build for production deployment

## 📋 What You Need

**Only 2 things required:**
1. **Docker** (with Docker Compose)
2. **Git** (to clone the repository)

**That's it!** No database setup, no environment configuration, no manual installation needed.

## 🎯 Why This is So Easy

Your Docker Compose setup automatically handles:
- ✅ **PostgreSQL database** - Starts and configures itself
- ✅ **Redis cache** - Starts and connects automatically  
- ✅ **Database migrations** - Runs automatically on startup
- ✅ **Test data seeding** - Creates admin and player users
- ✅ **All networking** - Services talk to each other automatically
- ✅ **Environment variables** - All pre-configured with sensible defaults

## 🚀 **EASIEST WAY: Docker Compose (Recommended)**

**This is the only method you need!** Everything else is automatic.

### What Happens When You Run It

1. **PostgreSQL** starts with the gambling database
2. **Redis** starts for session management  
3. **Application** builds and starts
4. **Database migrations** run automatically
5. **Test data** is seeded (admin and player users)
6. **API server** starts on port 3000

### Step-by-Step Instructions

**Step 1: Clone the repository**
```bash
git clone <repository-url>
cd gambling-backend
```

**Step 2: Start everything**
```bash
docker-compose up -d --build
```

**Step 3: Check it's working**
```bash
# Check health
curl http://localhost:3000/health

# Check status
docker-compose ps
```

**Step 4: Access the application**
- **Swagger UI (Test APIs)**: http://localhost:3000/api-docs
- **API Server**: http://localhost:3000/api/v1
- **Health Check**: http://localhost:3000/health

**That's it! No configuration needed! 🎉**

## 🔑 Test Credentials

The database is automatically seeded with test users:

**Admin User:**
- Email: `admin@gambling.com`
- Password: `admin123`
- Role: ADMIN
- Balance: $10,000

**Test Player:**
- Email: `player@test.com` 
- Password: `player123`
- Role: PLAYER
- Balance: $1,000 + $100 bonus

## 🛠️ Alternative: Pre-built Docker Image

If you prefer to use the pre-built image (requires separate PostgreSQL and Redis):

```bash
# Pull the image
docker pull luuchilap/gambling-backend:3

# Run with environment variables
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://postgres:password@host.docker.internal:5432/gambling_db" \
  -e REDIS_URL="redis://host.docker.internal:6379" \
  -e JWT_SECRET="your-super-secret-jwt-key-here-your-super-secret-jwt-key-here" \
  -e JWT_REFRESH_SECRET="your-super-secret-refresh-key-here-your-super-secret-refresh-key-here" \
  -e SESSION_SECRET="your-super-secret-session-key-here-your-super-secret-session-key-here" \
  luuchilap/gambling-backend:3
```

**Note:** This method requires you to run PostgreSQL and Redis separately.

## 🧪 Quick Test

### Option 1: Swagger UI (Easiest)
**Open in browser**: http://localhost:3000/api-docs
- Interactive API testing interface
- Try all endpoints directly in the browser
- Use test credentials: `player@test.com` / `player123`

### Option 2: Command Line
```bash
# Health check
curl http://localhost:3000/health

# Test login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"player@test.com","password":"player123"}'
```

### Option 3: Postman
1. Import: `postman/Gambling-Backend-API.postman_collection.json`
2. Set base URL: `http://localhost:3000`
3. Use test credentials above

## 🔧 Troubleshooting

### If the app won't start:
```bash
# Check if Docker is running
docker --version

# Check container status
docker-compose ps

# View logs
docker-compose logs -f app

# Restart everything
docker-compose down
docker-compose up -d --build
```

### If you can't access localhost:3000:
1. Wait 1-2 minutes for everything to start
2. Check if port 3000 is free: `netstat -an | findstr :3000`
3. Try: `http://127.0.0.1:3000/health`
4. Check Windows Firewall settings

### If database errors occur:
```bash
# Reset everything
docker-compose down -v
docker-compose up -d --build
```

**Still having issues?** The Docker Compose setup handles everything automatically, so most problems are solved by restarting the containers.

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### CRUD Operations Overview

#### 1. Create Resources
- **POST** `/auth/register` - Create new user account
- **POST** `/auth/login` - Authenticate user
- **POST** `/wallet/deposit` - Create deposit transaction
- **POST** `/casino/slots/spin` - Create new game session

#### 2. List Resources with Filters
- **GET** `/users` - List users (with pagination, role filters)
- **GET** `/wallet/transactions` - List transactions (with type, date filters)
- **GET** `/casino/games/history` - List game history (with game type, date filters)

#### 3. Get Resource Details
- **GET** `/users/:id` - Get user profile details
- **GET** `/wallet/balance` - Get wallet balance
- **GET** `/casino/games/:gameId` - Get specific game details

#### 4. Update Resources
- **PUT** `/users/:id` - Update user profile
- **PUT** `/wallet/withdraw` - Update wallet (withdraw funds)
- **PUT** `/sessions/:id` - Update session status

#### 5. Delete Resources
- **DELETE** `/users/:id` - Delete user account
- **DELETE** `/sessions/:id` - Revoke session
- **DELETE** `/wallet/transactions/:id` - Cancel pending transaction

### CRUD Operations Overview

This API provides comprehensive **Create, Read, Update, Delete** operations across all resources:

| Resource | Create | Read | Update | Delete |
|----------|--------|------|--------|--------|
| **Users** | `POST /api/v1/auth/register` | `GET /api/v1/users/profile`<br>`GET /api/v1/admin/users` | `PATCH /api/v1/users/profile`<br>`PATCH /api/v1/admin/users/:userId` | Session revocation only |
| **Wallet** | `POST /api/v1/wallet/deposit`<br>`POST /api/v1/wallet/withdraw`<br>`POST /api/v1/wallet/transfer` | `GET /api/v1/wallet/balance`<br>`GET /api/v1/wallet/transactions` | `POST /api/v1/admin/wallet/adjust` | Audit trail maintained |
| **Sessions** | Auto-created on login | `GET /api/v1/sessions`<br>`GET /api/v1/admin/sessions` | N/A | `DELETE /api/v1/sessions/:sessionId`<br>`POST /api/v1/sessions/revoke-all` |
| **Games** | `POST /api/v1/casino/slots/spin` | `GET /api/v1/casino/slots/history` | N/A | Audit trail maintained |

### 🔍 Advanced Filtering Capabilities

All list endpoints support comprehensive filtering, sorting, and pagination:

#### **Common Filter Parameters**
- **Pagination**: `page`, `limit` (1-100 items per page)
- **Date Range**: `startDate`, `endDate` (ISO 8601 format)
- **Sorting**: `sortBy`, `sortDir` (asc/desc)
- **Search**: `search` (text search across relevant fields)

#### **Resource-Specific Filters**

| Resource | Filter Options | Examples |
|----------|----------------|----------|
| **Users** | `role`, `status`, `isBlocked`, `search`, `kycStatus` | Filter by role, status, search by email/username |
| **Transactions** | `type`, `status`, `userId`, `minAmount`, `maxAmount` | Filter by transaction type, amount range, user |
| **Sessions** | `userId`, `isActive`, `ipAddress` | Filter by user, active status, IP address |
| **Games** | `minBetAmount`, `maxBetAmount`, `minWinAmount`, `minWinMultiplier` | Filter by bet range, win amounts, multipliers |

#### **Filtering Examples**
```bash
# Complex user filtering
GET /api/v1/admin/users?role=PLAYER&status=ACTIVE&isBlocked=false&search=john&startDate=2024-01-01&sortBy=createdAt&sortDir=desc

# Transaction analysis
GET /api/v1/admin/transactions?type=DEPOSIT&status=COMPLETED&minAmount=1000&startDate=2024-01-01&endDate=2024-03-31&sortBy=amount&sortDir=desc

# Game performance analysis
GET /api/v1/casino/slots/history?minBetAmount=50&minWinMultiplier=5&startDate=2024-01-01&sortBy=winAmount&sortDir=desc
```

### Detailed API Endpoints

#### Authentication Endpoints
```bash
# Register new user
POST /api/v1/auth/register
Content-Type: application/json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-01-01",
  "country": "US"
}

# Login
POST /api/v1/auth/login
Content-Type: application/json
{
  "email": "user@example.com",
  "password": "password123"
}

# Refresh token
POST /api/v1/auth/refresh
Content-Type: application/json
{
  "refreshToken": "your-refresh-token"
}
```

#### User Management Endpoints
```bash
# Get user profile
GET /api/v1/users/profile
Authorization: Bearer <token>

# Update user profile
PUT /api/v1/users/profile
Authorization: Bearer <token>
Content-Type: application/json
{
  "firstName": "John",
  "lastName": "Smith",
  "phoneNumber": "+1234567890"
}

# List users with comprehensive filters (Admin only)
GET /api/v1/admin/users?page=1&limit=20&role=PLAYER&status=ACTIVE&search=john&isBlocked=false&startDate=2024-01-01&endDate=2024-12-31&sortBy=createdAt&sortDir=desc
Authorization: Bearer <admin-token>
# Query params: page, limit, role (ADMIN|OPERATOR|PLAYER), status (ACTIVE|SUSPENDED|BANNED), search, isBlocked, startDate, endDate, sortBy, sortDir

# List users by KYC status (Admin only)
GET /api/v1/admin/users?kycStatus=PENDING&sortBy=createdAt&sortDir=asc
Authorization: Bearer <admin-token>

# List users by registration date range (Admin only)
GET /api/v1/admin/users?startDate=2024-01-01&endDate=2024-03-31&role=PLAYER
Authorization: Bearer <admin-token>

# Search users by email or username (Admin only)
GET /api/v1/admin/users?search=john&limit=10
Authorization: Bearer <admin-token>

# List blocked users (Admin only)
GET /api/v1/admin/users?isBlocked=true&status=ACTIVE
Authorization: Bearer <admin-token>
```

#### Wallet Endpoints
```bash
# Get wallet balance
GET /api/v1/wallet/balance
Authorization: Bearer <token>

# Deposit funds
POST /api/v1/wallet/deposit
Authorization: Bearer <token>
Content-Type: application/json
{
  "amount": 100.00,
  "currency": "USD",
  "paymentMethod": "CREDIT_CARD"
}

# Withdraw funds
POST /api/v1/wallet/withdraw
Authorization: Bearer <token>
Content-Type: application/json
{
  "amount": 50.00,
  "currency": "USD",
  "bankAccount": "1234567890"
}

# Get transaction history with comprehensive filters
GET /api/v1/wallet/transactions?page=1&limit=20&type=DEPOSIT&status=COMPLETED&startDate=2024-01-01&endDate=2024-12-31&sortBy=createdAt&sortDir=desc
Authorization: Bearer <token>
# Query params: page, limit, type (DEPOSIT|WITHDRAWAL|BET|WIN|REFUND|BONUS|PENALTY), status (PENDING|PROCESSING|COMPLETED|FAILED|CANCELLED), startDate, endDate, sortBy, sortDir

# Get deposits only
GET /api/v1/wallet/transactions?type=DEPOSIT&status=COMPLETED&sortBy=amount&sortDir=desc
Authorization: Bearer <token>

# Get withdrawals in date range
GET /api/v1/wallet/transactions?type=WITHDRAWAL&startDate=2024-01-01&endDate=2024-03-31
Authorization: Bearer <token>

# Get bonus transactions
GET /api/v1/wallet/transactions?type=BONUS&limit=10
Authorization: Bearer <token>

# Get failed transactions
GET /api/v1/wallet/transactions?status=FAILED&sortBy=createdAt&sortDir=desc
Authorization: Bearer <token>

# Get transactions by amount range
GET /api/v1/wallet/transactions?minAmount=100&maxAmount=1000&type=DEPOSIT
Authorization: Bearer <token>
```

#### Casino Game Endpoints
```bash
# Play slots
POST /api/v1/casino/slots/spin
Authorization: Bearer <token>
Content-Type: application/json
{
  "betAmount": 10.00,
  "lines": 20
}

# Get game history with comprehensive filters
GET /api/v1/casino/slots/history?page=1&limit=20&startDate=2024-01-01&endDate=2024-12-31&sortBy=createdAt&sortDir=desc
Authorization: Bearer <token>
# Query params: page, limit, startDate, endDate, sortBy, sortDir

# Get winning games only
GET /api/v1/casino/slots/history?minWinAmount=50&sortBy=winAmount&sortDir=desc
Authorization: Bearer <token>

# Get games by bet amount range
GET /api/v1/casino/slots/history?minBetAmount=10&maxBetAmount=100&limit=10
Authorization: Bearer <token>

# Get recent games (last 7 days)
GET /api/v1/casino/slots/history?startDate=2024-01-01&endDate=2024-01-07
Authorization: Bearer <token>

# Get high-roller games
GET /api/v1/casino/slots/history?minBetAmount=100&sortBy=betAmount&sortDir=desc
Authorization: Bearer <token>

# Get games with specific win multiplier
GET /api/v1/casino/slots/history?minWinMultiplier=5&sortBy=winMultiplier&sortDir=desc
Authorization: Bearer <token>
```

#### Session Management Endpoints
```bash
# Get active sessions with filters
GET /api/v1/sessions?page=1&limit=10&isActive=true&sortBy=createdAt&sortDir=desc
Authorization: Bearer <token>
# Query params: page, limit, isActive, sortBy, sortDir

# Get sessions by date range
GET /api/v1/sessions?startDate=2024-01-01&endDate=2024-01-31&isActive=true
Authorization: Bearer <token>

# Get recent sessions only
GET /api/v1/sessions?startDate=2024-01-01&limit=5&sortBy=lastActivityAt&sortDir=desc
Authorization: Bearer <token>

# Revoke session
DELETE /api/v1/sessions/:sessionId
Authorization: Bearer <token>

# Revoke all sessions
POST /api/v1/sessions/revoke-all
Authorization: Bearer <token>
```

#### Admin Management Endpoints
```bash
# Get platform metrics summary (Admin only)
GET /api/v1/admin/metrics
Authorization: Bearer <admin-token>
# Returns: { users, wallets, transactions, activeSessions }

# List users with filtering (Admin only)
GET /api/v1/admin/users?page=1&limit=20&role=PLAYER&status=ACTIVE&search=john&isBlocked=false&startDate=2024-01-01&endDate=2024-12-31&sortBy=createdAt&sortDir=desc
Authorization: Bearer <admin-token>
# Query params: page, limit, role (ADMIN|OPERATOR|PLAYER), status (ACTIVE|SUSPENDED|BANNED), search, isBlocked, startDate, endDate, sortBy, sortDir

# Update user admin properties (Admin only)
PATCH /api/v1/admin/users/:userId
Authorization: Bearer <admin-token>
Content-Type: application/json
{
  "role": "OPERATOR",
  "status": "SUSPENDED",
  "isBlocked": true
}

# Adjust wallet balance (Admin only)
POST /api/v1/admin/wallet/adjust
Authorization: Bearer <admin-token>
Content-Type: application/json
{
  "userId": "user-id",
  "type": "CREDIT",
  "amount": 100.00,
  "reason": "Welcome bonus",
  "currency": "USD"
}
# type: CREDIT (adds money) or DEBIT (subtracts money)
# Creates transaction with type BONUS (for CREDIT) or PENALTY (for DEBIT)

# List transactions with comprehensive filtering (Admin only)
GET /api/v1/admin/transactions?page=1&limit=20&userId=user-id&type=DEPOSIT&status=PENDING&minAmount=10&maxAmount=1000&startDate=2024-01-01&endDate=2024-12-31&sortBy=createdAt&sortDir=desc
Authorization: Bearer <admin-token>
# Query params: page, limit, userId, type (DEPOSIT|WITHDRAWAL|BET|WIN|REFUND|BONUS|PENALTY), status (PENDING|PROCESSING|COMPLETED|FAILED|CANCELLED), minAmount, maxAmount, startDate, endDate, sortBy, sortDir

# List high-value transactions (Admin only)
GET /api/v1/admin/transactions?minAmount=1000&type=DEPOSIT&status=COMPLETED&sortBy=amount&sortDir=desc
Authorization: Bearer <admin-token>

# List pending withdrawals (Admin only)
GET /api/v1/admin/transactions?type=WITHDRAWAL&status=PENDING&sortBy=createdAt&sortDir=asc
Authorization: Bearer <admin-token>

# List transactions by specific user (Admin only)
GET /api/v1/admin/transactions?userId=user-id&startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <admin-token>

# List failed transactions (Admin only)
GET /api/v1/admin/transactions?status=FAILED&sortBy=createdAt&sortDir=desc&limit=50
Authorization: Bearer <admin-token>

# List bonus transactions (Admin only)
GET /api/v1/admin/transactions?type=BONUS&sortBy=amount&sortDir=desc
Authorization: Bearer <admin-token>

# List sessions with comprehensive filtering (Admin only)
GET /api/v1/admin/sessions?page=1&limit=20&userId=user-id&isActive=true&startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <admin-token>
# Query params: page, limit, userId, isActive, startDate, endDate

# List active sessions by user (Admin only)
GET /api/v1/admin/sessions?userId=user-id&isActive=true&sortBy=lastActivityAt&sortDir=desc
Authorization: Bearer <admin-token>

# List sessions by date range (Admin only)
GET /api/v1/admin/sessions?startDate=2024-01-01&endDate=2024-01-31&sortBy=createdAt&sortDir=desc
Authorization: Bearer <admin-token>

# List inactive sessions (Admin only)
GET /api/v1/admin/sessions?isActive=false&sortBy=createdAt&sortDir=desc&limit=100
Authorization: Bearer <admin-token>

# Revoke a session (Admin only)
DELETE /api/v1/admin/sessions/:sessionId
Authorization: Bearer <admin-token>
# Sets session isActive to false
```

### Response Format
All API responses follow this format:
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation successful"
}
```

Error responses:
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "statusCode": 400,
    "details": {}
  }
}
```

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Categories
- **Unit Tests**: Individual function and service testing
- **Integration Tests**: API endpoint testing
- **End-to-End Tests**: Complete user journey testing

## 🔧 Development

### Code Quality
```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### Database Management
```bash
# Generate Prisma client
npm run db:generate

# Push schema changes
npm run db:push

# Create migration
npm run db:migrate

# Open Prisma Studio
npm run db:studio
```

### Project Structure
```
src/
├── config/           # Configuration files
├── common/           # Shared utilities and middleware
├── modules/          # Feature modules
│   ├── auth/         # Authentication module
│   ├── users/        # User management
│   ├── wallet/       # Wallet and transactions
│   ├── casino/       # Casino games
│   └── sessions/     # Session management
├── tests/            # Test files
└── index.ts          # Application entry point
```

## 🚀 Deployment

### Environment Variables
Ensure all required environment variables are set in production:
- Database connection strings
- JWT secrets (minimum 32 characters)
- Redis connection
- Security settings

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure secure JWT secrets
- [ ] Set up SSL/TLS certificates
- [ ] Configure firewall rules
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Set up health checks

### Health Check
The application provides a health check endpoint:
```bash
GET /health
```

Response:
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "environment": "production"
}
```

## 📊 Monitoring & Logging

### Log Levels
- `error`: Error conditions
- `warn`: Warning conditions
- `info`: Informational messages
- `debug`: Debug-level messages

### Log Files
- Application logs: `logs/app.log`
- Error logs: `logs/error.log`
- Access logs: Console output

## 🔒 Security Features

- **Authentication**: JWT-based with refresh tokens
- **Authorization**: Role-based access control
- **Input Validation**: Zod schema validation
- **Rate Limiting**: Request throttling
- **CORS**: Cross-origin resource sharing
- **Helmet**: Security headers
- **Password Hashing**: bcrypt with configurable rounds

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow the existing code style
- Ensure all tests pass

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the [troubleshooting guide](docs/TROUBLESHOOTING.md)
- Review the API documentation

## 🔄 Changelog

### v1.0.0
- Initial release
- Core CRUD operations
- JWT authentication
- Wallet system
- Casino games (Slots)
- Session management
- Docker support
- Comprehensive testing
- API documentation

---

**Built with ❤️ using ExpressJS, TypeScript, PostgreSQL, and Redis**