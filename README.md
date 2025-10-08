# Gambling Backend Server

A comprehensive gambling backend server built with ExpressJS, TypeScript, and PostgreSQL, supporting casino games, sports betting, and poker rooms.

## Features

- **Casino Games**: Slots, Blackjack, Roulette with provably fair algorithms
- **Sports Betting**: Event management, odds calculation, bet placement and settlement
- **Poker Rooms**: Cash games and tournaments with Texas Hold'em
- **Authentication**: JWT + OAuth2 (Google, Facebook) with RBAC
- **Real-time**: WebSocket support for live updates
- **Wallet System**: Multi-currency support with atomic transactions
- **Admin Panel**: User management, reporting, and system monitoring
- **Testing**: Comprehensive test suite with Jest and Supertest
- **Documentation**: OpenAPI/Swagger documentation
- **DevOps**: Docker containerization and CI/CD pipeline

## Technology Stack

- **Runtime**: Node.js 18+ with TypeScript
- **Framework**: ExpressJS
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for sessions and game state
- **Authentication**: JWT + OAuth2 (Passport.js)
- **Real-time**: Socket.io
- **Testing**: Jest + Supertest
- **Validation**: Zod schemas
- **Documentation**: OpenAPI/Swagger
- **Logging**: Winston
- **Containerization**: Docker

## Project Structure

```
src/
├── config/           # Configuration files
├── modules/          # Feature modules
│   ├── auth/        # Authentication & authorization
│   ├── users/       # User management
│   ├── wallet/      # Wallet & transactions
│   ├── casino/      # Casino games
│   ├── sports/      # Sports betting
│   └── poker/       # Poker rooms
├── common/          # Shared utilities
│   ├── middleware/  # Express middleware
│   ├── decorators/  # TypeScript decorators
│   ├── guards/      # Auth guards
│   ├── validators/  # Zod schemas
│   └── utils/       # Helper functions
├── database/        # Prisma schema & migrations
├── websocket/       # Socket.io handlers
└── tests/           # Test suites
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gambling-backend-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Database setup**
   ```bash
   # Start PostgreSQL and Redis
   docker-compose up -d postgres redis
   
   # Run database migrations
   npm run db:migrate
   
   # Seed the database
   npm run db:seed
   ```

5. **Start development server**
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

## API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- app.test.ts
```

## Database Management

```bash
# Generate Prisma client
npm run db:generate

# Create and apply migration
npm run db:migrate

# Reset database
npm run db:push

# Open Prisma Studio
npm run db:studio
```

## Development

### Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### Environment Variables

Key environment variables:

- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_REFRESH_SECRET`: JWT refresh token secret
- `GOOGLE_CLIENT_ID`: Google OAuth client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret
- `FACEBOOK_APP_ID`: Facebook OAuth app ID
- `FACEBOOK_APP_SECRET`: Facebook OAuth app secret

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/google` - Google OAuth
- `GET /api/v1/auth/facebook` - Facebook OAuth

### Users
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile
- `POST /api/v1/users/kyc` - Submit KYC documents

### Wallet
- `GET /api/v1/wallet/balance` - Get wallet balance
- `POST /api/v1/wallet/deposit` - Deposit funds
- `POST /api/v1/wallet/withdraw` - Withdraw funds
- `GET /api/v1/wallet/transactions` - Get transaction history

### Casino
- `POST /api/v1/casino/slots/spin` - Spin slots
- `POST /api/v1/casino/blackjack/start` - Start blackjack game
- `POST /api/v1/casino/roulette/spin` - Spin roulette

### Sports
- `GET /api/v1/sports/events` - Get sports events
- `GET /api/v1/sports/events/:id/markets` - Get event markets
- `POST /api/v1/sports/bets` - Place bet

### Poker
- `GET /api/v1/poker/rooms` - Get poker rooms
- `POST /api/v1/poker/rooms` - Create poker room
- `POST /api/v1/poker/tables/:id/join` - Join poker table

## Security Features

- **Input Validation**: Zod schemas for all endpoints
- **Rate Limiting**: Per-IP and per-user limits
- **CORS Protection**: Configurable CORS policies
- **Helmet Security**: Security headers
- **SQL Injection Prevention**: Prisma ORM
- **XSS Protection**: Input sanitization
- **Audit Logging**: Complete operation tracking

## Performance

- **Database Optimization**: Indexed queries, connection pooling
- **Caching**: Redis for frequently accessed data
- **Compression**: Gzip compression for responses
- **WebSocket Optimization**: Message batching and compression

## Monitoring

- **Health Checks**: `/health` endpoint
- **Logging**: Winston with multiple transports
- **Error Tracking**: Comprehensive error handling
- **Metrics**: Request/response logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For support and questions, please contact the development team.
