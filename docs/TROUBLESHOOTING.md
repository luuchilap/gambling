# Troubleshooting Guide

## Overview

This guide provides comprehensive troubleshooting information for the gambling backend server. It covers common issues, error messages, debugging techniques, and solutions for various problems that may occur during development, testing, and production.

## Common Issues and Solutions

### 1. Application Startup Issues

#### Issue: Application Won't Start

**Symptoms:**
- Server fails to start
- Port already in use error
- Database connection errors
- Missing environment variables

**Solutions:**

**Port Already in Use:**
```bash
# Check what's using the port
lsof -i :3000
netstat -tulpn | grep :3000

# Kill the process
kill -9 <PID>

# Or use a different port
PORT=3001 npm start
```

**Missing Environment Variables:**
```bash
# Check if .env file exists
ls -la .env

# Copy from example
cp env.example .env

# Edit environment variables
nano .env
```

**Database Connection Issues:**
```bash
# Test database connection
psql -h localhost -U postgres -d gambling_db -c "SELECT 1;"

# Check database status
sudo systemctl status postgresql

# Restart database
sudo systemctl restart postgresql
```

#### Issue: Module Not Found Errors

**Error**: `Cannot find module '@/config/logger'`

**Solutions:**

**Check Path Aliases:**
```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

**Check Jest Configuration:**
```javascript
// jest.config.js
module.exports = {
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  }
};
```

**Rebuild Application:**
```bash
npm run build
npm start
```

### 2. Database Issues

#### Issue: Database Connection Failed

**Error**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solutions:**

**Check PostgreSQL Status:**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql

# Enable auto-start
sudo systemctl enable postgresql
```

**Verify Database Credentials:**
```bash
# Test connection
psql -h localhost -U postgres -d gambling_db

# Check database exists
psql -h localhost -U postgres -l
```

**Check Database URL:**
```bash
# Verify DATABASE_URL format
echo $DATABASE_URL
# Should be: postgresql://username:password@hostname:port/database
```

#### Issue: Prisma Client Issues

**Error**: `PrismaClient is not defined`

**Solutions:**

**Generate Prisma Client:**
```bash
npx prisma generate
```

**Reset Database:**
```bash
npx prisma migrate reset
npx prisma migrate dev
npx prisma generate
```

**Check Prisma Schema:**
```bash
# Validate schema
npx prisma validate

# Format schema
npx prisma format
```

#### Issue: Migration Failures

**Error**: `Migration failed`

**Solutions:**

**Check Migration Status:**
```bash
npx prisma migrate status
```

**Reset Migrations:**
```bash
npx prisma migrate reset
npx prisma migrate dev
```

**Manual Migration:**
```bash
# Create new migration
npx prisma migrate dev --name fix_schema

# Apply specific migration
npx prisma migrate deploy
```

### 3. Authentication Issues

#### Issue: JWT Token Errors

**Error**: `Invalid token` or `Token expired`

**Solutions:**

**Check JWT Secret:**
```bash
# Verify JWT_SECRET is set
echo $JWT_SECRET

# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Check Token Expiration:**
```typescript
// Verify token expiration
const decoded = jwt.verify(token, process.env.JWT_SECRET!);
console.log('Token expires at:', new Date(decoded.exp * 1000));
```

**Refresh Token Issues:**
```typescript
// Check refresh token in database
const session = await prisma.session.findUnique({
  where: { token: refreshToken }
});

if (!session || session.expiresAt < new Date()) {
  // Token expired or invalid
}
```

#### Issue: Password Hashing Problems

**Error**: `bcrypt hash failed`

**Solutions:**

**Check bcrypt Rounds:**
```typescript
const rounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
console.log('bcrypt rounds:', rounds);
```

**Test Password Hashing:**
```typescript
import bcrypt from 'bcryptjs';

const password = 'testpassword';
const hashed = await bcrypt.hash(password, 12);
const isValid = await bcrypt.compare(password, hashed);
console.log('Password hash test:', isValid);
```

### 4. API Issues

#### Issue: 500 Internal Server Errors

**Symptoms:**
- API returns 500 errors
- Server logs show errors
- Application crashes

**Solutions:**

**Check Server Logs:**
```bash
# View application logs
pm2 logs gambling-backend

# View error logs
tail -f logs/error.log
```

**Debug Mode:**
```bash
# Enable debug logging
LOG_LEVEL=debug npm start

# Check specific endpoint
curl -v http://localhost:3000/api/v1/health
```

**Database Connection:**
```typescript
// Test database connection
try {
  await prisma.$connect();
  console.log('Database connected');
} catch (error) {
  console.error('Database connection failed:', error);
}
```

#### Issue: 404 Not Found Errors

**Error**: `Cannot GET /api/v1/endpoint`

**Solutions:**

**Check Route Registration:**
```typescript
// Verify routes are registered
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/casino', casinoRoutes);
app.use('/api/v1/sessions', sessionRoutes);
```

**Check Route Definitions:**
```typescript
// Verify route exists
router.get('/balance', walletController.getBalance);
```

**Test Route:**
```bash
# Test specific route
curl -X GET http://localhost:3000/api/v1/wallet/balance \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Issue: 401 Unauthorized Errors

**Error**: `Authentication required`

**Solutions:**

**Check Authorization Header:**
```bash
# Verify token format
curl -X GET http://localhost:3000/api/v1/wallet/balance \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Validate Token:**
```typescript
// Check token format
const authHeader = req.headers.authorization;
const token = authHeader && authHeader.split(' ')[1];

if (!token) {
  return res.status(401).json({ error: 'Token required' });
}
```

**Check User Status:**
```typescript
// Verify user is active
const user = await prisma.user.findUnique({
  where: { id: decoded.userId },
  select: { isActive: true }
});

if (!user || !user.isActive) {
  return res.status(401).json({ error: 'User inactive' });
}
```

### 5. Testing Issues

#### Issue: Test Failures

**Error**: `Test failed` or `Timeout`

**Solutions:**

**Check Test Environment:**
```bash
# Verify test environment
NODE_ENV=test npm test

# Run specific test
npm test -- --testPathPattern=auth.test.ts
```

**Check Test Database:**
```bash
# Verify test database
psql -h localhost -U postgres -d gambling_test_db -c "SELECT 1;"
```

**Clear Test Data:**
```bash
# Reset test database
npx prisma migrate reset --force
npx prisma migrate dev
```

#### Issue: Mock Issues

**Error**: `Mock not working` or `Prisma client not mocked`

**Solutions:**

**Check Mock Setup:**
```typescript
// Verify mock is set up
jest.mock('@/config/database', () => ({
  default: mockPrismaClient
}));
```

**Reset Mocks:**
```typescript
beforeEach(() => {
  jest.clearAllMocks();
  // Reset mock implementations
});
```

**Check Mock Data:**
```typescript
// Verify mock data
mockPrismaClient.user.findUnique.mockResolvedValue({
  id: 'user_123',
  email: 'test@example.com'
});
```

### 6. Performance Issues

#### Issue: Slow Response Times

**Symptoms:**
- API responses are slow
- Database queries are slow
- High memory usage

**Solutions:**

**Check Database Performance:**
```sql
-- Check slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC;

-- Check database size
SELECT pg_size_pretty(pg_database_size('gambling_db'));
```

**Optimize Queries:**
```typescript
// Use select to limit fields
const user = await prisma.user.findUnique({
  where: { id },
  select: { id: true, email: true, firstName: true }
});

// Use include for relations
const user = await prisma.user.findUnique({
  where: { id },
  include: { wallet: true }
});
```

**Check Memory Usage:**
```bash
# Check memory usage
htop
free -h

# Check Node.js memory
node --max-old-space-size=4096 dist/index.js
```

#### Issue: High CPU Usage

**Solutions:**

**Check Process Usage:**
```bash
# Check CPU usage
top -p $(pgrep -f "node dist/index.js")

# Check system load
uptime
```

**Optimize Code:**
```typescript
// Use connection pooling
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});

// Use caching
const cached = await redis.get(`user:${id}`);
if (cached) {
  return JSON.parse(cached);
}
```

### 7. Redis Issues

#### Issue: Redis Connection Failed

**Error**: `Redis connection failed`

**Solutions:**

**Check Redis Status:**
```bash
# Check if Redis is running
sudo systemctl status redis

# Start Redis
sudo systemctl start redis

# Test Redis connection
redis-cli ping
```

**Check Redis Configuration:**
```bash
# Check Redis config
redis-cli config get "*"

# Check Redis logs
sudo tail -f /var/log/redis/redis-server.log
```

**Test Redis Connection:**
```typescript
// Test Redis connection
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

redis.on('connect', () => {
  console.log('Redis connected');
});

redis.on('error', (err) => {
  console.error('Redis error:', err);
});
```

### 8. Deployment Issues

#### Issue: Docker Container Issues

**Error**: `Container failed to start`

**Solutions:**

**Check Docker Logs:**
```bash
# View container logs
docker logs gambling-backend

# Check container status
docker ps -a
```

**Check Dockerfile:**
```dockerfile
# Verify Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["node", "dist/index.js"]
```

**Check Environment Variables:**
```bash
# Check environment variables in container
docker exec -it gambling-backend env
```

#### Issue: Production Deployment Issues

**Solutions:**

**Check Production Logs:**
```bash
# View production logs
pm2 logs gambling-backend

# Check system logs
sudo journalctl -u gambling-backend
```

**Check Database Connection:**
```bash
# Test production database
psql -h production-db -U gambling_user -d gambling_prod -c "SELECT 1;"
```

**Check SSL Certificates:**
```bash
# Verify SSL certificates
openssl x509 -in /etc/ssl/certs/server.crt -text -noout

# Check certificate expiration
openssl x509 -in /etc/ssl/certs/server.crt -noout -dates
```

### 9. Security Issues

#### Issue: Security Vulnerabilities

**Solutions:**

**Check Dependencies:**
```bash
# Audit dependencies
npm audit

# Fix vulnerabilities
npm audit fix

# Check for known vulnerabilities
npx audit-ci
```

**Check Security Headers:**
```bash
# Test security headers
curl -I https://api.example.com/api/v1/health

# Check for missing headers
curl -I https://api.example.com/api/v1/health | grep -i "x-frame-options"
```

**Check SSL/TLS:**
```bash
# Test SSL configuration
openssl s_client -connect api.example.com:443

# Check SSL rating
curl -s "https://api.ssllabs.com/api/v3/analyze?host=api.example.com"
```

### 10. Monitoring and Debugging

#### Debugging Techniques

**Enable Debug Logging:**
```bash
# Set debug level
LOG_LEVEL=debug npm start

# Enable Prisma logging
DEBUG=prisma:* npm start
```

**Use Debugger:**
```bash
# Start with debugger
node --inspect dist/index.js

# Connect debugger
# Chrome: chrome://inspect
# VS Code: Attach to process
```

**Check System Resources:**
```bash
# Check system resources
htop
iostat -x 1
free -h
df -h
```

**Monitor Network:**
```bash
# Check network connections
netstat -tulpn | grep :3000

# Check network traffic
tcpdump -i any port 3000
```

#### Performance Monitoring

**Application Metrics:**
```typescript
// Add metrics collection
import prometheus from 'prom-client';

const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code']
});

const httpRequestTotal = new prometheus.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});
```

**Database Monitoring:**
```sql
-- Monitor database performance
SELECT 
  schemaname,
  tablename,
  n_tup_ins,
  n_tup_upd,
  n_tup_del,
  n_live_tup,
  n_dead_tup
FROM pg_stat_user_tables;

-- Check slow queries
SELECT 
  query,
  mean_time,
  calls,
  total_time
FROM pg_stat_statements
ORDER BY mean_time DESC;
```

## Error Code Reference

### HTTP Status Codes

| Code | Description | Common Causes |
|------|-------------|---------------|
| 400 | Bad Request | Invalid input, validation errors |
| 401 | Unauthorized | Missing/invalid token, expired session |
| 403 | Forbidden | Insufficient permissions, account locked |
| 404 | Not Found | Route not found, resource doesn't exist |
| 409 | Conflict | Resource already exists, duplicate data |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error, database connection issues |
| 502 | Bad Gateway | Upstream server error |
| 503 | Service Unavailable | Server overloaded, maintenance mode |

### Application Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| AUTH_001 | Invalid credentials | Check username/password |
| AUTH_002 | Token expired | Refresh token or re-login |
| AUTH_003 | Account locked | Contact support |
| VALIDATION_001 | Invalid input | Check request format |
| VALIDATION_002 | Missing required field | Include all required fields |
| DATABASE_001 | Connection failed | Check database status |
| DATABASE_002 | Query timeout | Optimize query or increase timeout |
| RATE_LIMIT_001 | Too many requests | Wait and retry |
| SECURITY_001 | Suspicious activity | Check request patterns |

## Prevention Strategies

### 1. Proactive Monitoring

**Health Checks:**
```typescript
// Implement health checks
app.get('/health', async (req, res) => {
  try {
    // Check database
    await prisma.$queryRaw`SELECT 1`;
    
    // Check Redis
    await redis.ping();
    
    res.json({ status: 'healthy' });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});
```

**Monitoring Setup:**
```typescript
// Add monitoring middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
  });
  
  next();
});
```

### 2. Error Handling

**Global Error Handler:**
```typescript
// Global error handler
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Global error:', error);
  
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
});
```

**Graceful Shutdown:**
```typescript
// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  
  // Close database connections
  await prisma.$disconnect();
  
  // Close Redis connections
  await redis.quit();
  
  process.exit(0);
});
```

### 3. Testing and Validation

**Automated Testing:**
```bash
# Run tests before deployment
npm test

# Run integration tests
npm run test:integration

# Run security tests
npm run test:security
```

**Input Validation:**
```typescript
// Validate all inputs
const validateInput = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Validation error',
          details: error.errors
        }
      });
    }
  };
};
```

This comprehensive troubleshooting guide provides solutions for common issues and helps maintain the stability and performance of the gambling backend server.
