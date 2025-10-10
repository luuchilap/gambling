# Environment Variables Guide

## Overview

This document provides a comprehensive guide to all environment variables used in the gambling backend server. It includes descriptions, default values, validation rules, and security considerations for each variable.

## Environment Variable Categories

### 1. Application Configuration

#### NODE_ENV
**Description**: Specifies the application environment mode.

**Type**: `string`  
**Values**: `development` | `test` | `production`  
**Default**: `development`  
**Required**: No  
**Example**: `NODE_ENV=production`

**Usage**:
```typescript
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';
```

**Security Notes**:
- Affects logging levels and error handling
- Determines which middleware is enabled
- Controls rate limiting and security features

#### PORT
**Description**: The port number on which the server will listen.

**Type**: `number`  
**Default**: `3000`  
**Required**: No  
**Example**: `PORT=8080`

**Usage**:
```typescript
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
```

**Security Notes**:
- Ensure the port is not exposed to unauthorized access
- Use firewall rules to restrict access
- Consider using a reverse proxy in production

#### HOST
**Description**: The host address on which the server will bind.

**Type**: `string`  
**Default**: `localhost`  
**Required**: No  
**Example**: `HOST=0.0.0.0`

**Usage**:
```typescript
const host = process.env.HOST || 'localhost';
app.listen(port, host, () => {
  console.log(`Server running on ${host}:${port}`);
});
```

**Security Notes**:
- `0.0.0.0` binds to all interfaces (use with caution)
- `localhost` or `127.0.0.1` for local development only
- Use specific IP addresses in production

### 2. Database Configuration

#### DATABASE_URL
**Description**: PostgreSQL database connection string.

**Type**: `string`  
**Format**: `postgresql://username:password@hostname:port/database`  
**Required**: Yes  
**Example**: `DATABASE_URL=postgresql://user:pass@localhost:5432/gambling_db`

**Usage**:
```typescript
// Prisma configuration
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});
```

**Security Notes**:
- Contains sensitive credentials
- Use environment-specific URLs
- Enable SSL in production
- Rotate credentials regularly

**Production Example**:
```
DATABASE_URL=postgresql://gambling_user:secure_password@db.example.com:5432/gambling_prod?sslmode=require
```

#### DATABASE_POOL_SIZE
**Description**: Maximum number of database connections in the pool.

**Type**: `number`  
**Default**: `20`  
**Required**: No  
**Example**: `DATABASE_POOL_SIZE=50`

**Usage**:
```typescript
const poolSize = parseInt(process.env.DATABASE_POOL_SIZE || '20');
```

**Security Notes**:
- Higher values increase resource usage
- Monitor database connection limits
- Adjust based on server capacity

#### DATABASE_TIMEOUT
**Description**: Database connection timeout in milliseconds.

**Type**: `number`  
**Default**: `30000` (30 seconds)  
**Required**: No  
**Example**: `DATABASE_TIMEOUT=60000`

### 3. Redis Configuration

#### REDIS_URL
**Description**: Redis connection string for caching and session storage.

**Type**: `string`  
**Format**: `redis://username:password@hostname:port`  
**Required**: No  
**Example**: `REDIS_URL=redis://localhost:6379`

**Usage**:
```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
```

**Security Notes**:
- Use authentication in production
- Enable SSL/TLS for remote connections
- Secure network access

**Production Example**:
```
REDIS_URL=rediss://username:password@redis.example.com:6380
```

#### REDIS_POOL_SIZE
**Description**: Maximum number of Redis connections in the pool.

**Type**: `number`  
**Default**: `10`  
**Required**: No  
**Example**: `REDIS_POOL_SIZE=20`

### 4. JWT Configuration

#### JWT_SECRET
**Description**: Secret key for signing JWT access tokens.

**Type**: `string`  
**Length**: Minimum 32 characters  
**Required**: Yes  
**Example**: `JWT_SECRET=your-super-secret-jwt-key-256-bits`

**Usage**:
```typescript
const accessToken = sign(
  { userId: user.id },
  process.env.JWT_SECRET!,
  { expiresIn: '1h' }
);
```

**Security Notes**:
- Must be cryptographically secure
- Use different secrets for different environments
- Rotate regularly
- Store securely (use secret management services)

**Generation**:
```bash
# Generate a secure secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### JWT_REFRESH_SECRET
**Description**: Secret key for signing JWT refresh tokens.

**Type**: `string`  
**Length**: Minimum 32 characters  
**Required**: Yes  
**Example**: `JWT_REFRESH_SECRET=your-super-secret-refresh-key-256-bits`

**Security Notes**:
- Must be different from JWT_SECRET
- Use strong, unique secrets
- Rotate independently from access token secret

#### JWT_EXPIRES_IN
**Description**: Access token expiration time.

**Type**: `string`  
**Default**: `1h`  
**Required**: No  
**Example**: `JWT_EXPIRES_IN=30m`

**Valid Formats**:
- `30m` (30 minutes)
- `1h` (1 hour)
- `2h` (2 hours)
- `1d` (1 day)

#### JWT_REFRESH_EXPIRES_IN
**Description**: Refresh token expiration time.

**Type**: `string`  
**Default**: `7d`  
**Required**: No  
**Example**: `JWT_REFRESH_EXPIRES_IN=30d`

### 5. Session Configuration

#### SESSION_SECRET
**Description**: Secret key for session management.

**Type**: `string`  
**Length**: Minimum 32 characters  
**Required**: Yes  
**Example**: `SESSION_SECRET=your-super-secret-session-key-256-bits`

**Usage**:
```typescript
app.use(session({
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));
```

**Security Notes**:
- Must be cryptographically secure
- Use different secrets for different environments
- Rotate regularly

### 6. Security Configuration

#### BCRYPT_ROUNDS
**Description**: Number of rounds for bcrypt password hashing.

**Type**: `number`  
**Default**: `12`  
**Required**: No  
**Example**: `BCRYPT_ROUNDS=12`

**Usage**:
```typescript
const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
const hashedPassword = await bcrypt.hash(password, saltRounds);
```

**Security Notes**:
- Higher values increase security but slow down hashing
- Recommended: 12-14 for production
- Lower values (10-11) for development
- Monitor performance impact

**Performance Impact**:
- 10 rounds: ~65ms
- 12 rounds: ~250ms
- 14 rounds: ~1000ms

#### RATE_LIMIT_WINDOW_MS
**Description**: Rate limiting window in milliseconds.

**Type**: `number`  
**Default**: `900000` (15 minutes)  
**Required**: No  
**Example**: `RATE_LIMIT_WINDOW_MS=600000`

**Usage**:
```typescript
const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000');
```

#### RATE_LIMIT_MAX_REQUESTS
**Description**: Maximum number of requests per window.

**Type**: `number`  
**Default**: `100`  
**Required**: No  
**Example**: `RATE_LIMIT_MAX_REQUESTS=200`

**Usage**:
```typescript
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100');
```

### 7. Logging Configuration

#### LOG_LEVEL
**Description**: Logging level for the application.

**Type**: `string`  
**Values**: `error` | `warn` | `info` | `debug`  
**Default**: `info`  
**Required**: No  
**Example**: `LOG_LEVEL=debug`

**Usage**:
```typescript
const logLevel = process.env.LOG_LEVEL || 'info';
const logger = winston.createLogger({
  level: logLevel,
  // ... other configuration
});
```

**Security Notes**:
- `debug` level may expose sensitive information
- Use `info` or `warn` in production
- `error` level for minimal logging

#### LOG_FORMAT
**Description**: Log output format.

**Type**: `string`  
**Values**: `json` | `simple` | `combined`  
**Default**: `json`  
**Required**: No  
**Example**: `LOG_FORMAT=json`

### 8. Monitoring Configuration

#### ENABLE_METRICS
**Description**: Enable application metrics collection.

**Type**: `boolean`  
**Default**: `false`  
**Required**: No  
**Example**: `ENABLE_METRICS=true`

**Usage**:
```typescript
if (process.env.ENABLE_METRICS === 'true') {
  // Enable metrics collection
  app.use(metricsMiddleware);
}
```

#### METRICS_PORT
**Description**: Port for metrics endpoint.

**Type**: `number`  
**Default**: `9090`  
**Required**: No  
**Example**: `METRICS_PORT=9090`

### 9. External Services

#### EMAIL_SERVICE_URL
**Description**: URL for email service (if using external service).

**Type**: `string`  
**Required**: No  
**Example**: `EMAIL_SERVICE_URL=https://api.sendgrid.com/v3/mail/send`

#### EMAIL_API_KEY
**Description**: API key for email service.

**Type**: `string`  
**Required**: No  
**Example**: `EMAIL_API_KEY=SG.your-sendgrid-api-key`

**Security Notes**:
- Store securely
- Use environment-specific keys
- Rotate regularly

#### SMS_SERVICE_URL
**Description**: URL for SMS service.

**Type**: `string`  
**Required**: No  
**Example**: `SMS_SERVICE_URL=https://api.twilio.com/2010-04-01/Accounts/ACxxx/Messages.json`

#### SMS_API_KEY
**Description**: API key for SMS service.

**Type**: `string`  
**Required**: No  
**Example**: `SMS_API_KEY=your-twilio-api-key`

### 10. File Storage

#### UPLOAD_DIR
**Description**: Directory for file uploads.

**Type**: `string`  
**Default**: `uploads`  
**Required**: No  
**Example**: `UPLOAD_DIR=/var/uploads`

#### MAX_FILE_SIZE
**Description**: Maximum file size in bytes.

**Type**: `number`  
**Default**: `10485760` (10MB)  
**Required**: No  
**Example**: `MAX_FILE_SIZE=52428800`

#### ALLOWED_FILE_TYPES
**Description**: Comma-separated list of allowed file types.

**Type**: `string`  
**Default**: `image/jpeg,image/png,image/gif`  
**Required**: No  
**Example**: `ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf`

### 11. CORS Configuration

#### ALLOWED_ORIGINS
**Description**: Comma-separated list of allowed CORS origins.

**Type**: `string`  
**Required**: No  
**Example**: `ALLOWED_ORIGINS=https://app.example.com,https://admin.example.com`

**Usage**:
```typescript
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
```

**Security Notes**:
- Be specific with origins
- Avoid using wildcards in production
- Include protocol (http/https)

### 12. SSL/TLS Configuration

#### SSL_CERT_PATH
**Description**: Path to SSL certificate file.

**Type**: `string`  
**Required**: No  
**Example**: `SSL_CERT_PATH=/etc/ssl/certs/server.crt`

#### SSL_KEY_PATH
**Description**: Path to SSL private key file.

**Type**: `string`  
**Required**: No  
**Example**: `SSL_KEY_PATH=/etc/ssl/private/server.key`

#### SSL_CA_PATH
**Description**: Path to SSL certificate authority file.

**Type**: `string`  
**Required**: No  
**Example**: `SSL_CA_PATH=/etc/ssl/certs/ca.crt`

## Environment-Specific Configurations

### Development Environment

```bash
# .env.development
NODE_ENV=development
PORT=3000
HOST=localhost

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/gambling_dev

# Redis
REDIS_URL=redis://localhost:6379

# JWT (use weak secrets for development)
JWT_SECRET=dev-jwt-secret-key-32-chars
JWT_REFRESH_SECRET=dev-refresh-secret-key-32-chars
SESSION_SECRET=dev-session-secret-key-32-chars

# Security (relaxed for development)
BCRYPT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=1000

# Logging
LOG_LEVEL=debug
LOG_FORMAT=simple

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Test Environment

```bash
# .env.test
NODE_ENV=test
PORT=3001
HOST=localhost

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/gambling_test

# Redis
REDIS_URL=redis://localhost:6379

# JWT (test secrets)
JWT_SECRET=test-jwt-secret-key-32-chars
JWT_REFRESH_SECRET=test-refresh-secret-key-32-chars
SESSION_SECRET=test-session-secret-key-32-chars

# Security (disabled for tests)
BCRYPT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=1000

# Logging
LOG_LEVEL=error
LOG_FORMAT=json
```

### Production Environment

```bash
# .env.production
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database
DATABASE_URL=postgresql://gambling_user:secure_password@db.example.com:5432/gambling_prod?sslmode=require

# Redis
REDIS_URL=rediss://username:password@redis.example.com:6380

# JWT (strong secrets)
JWT_SECRET=production-jwt-secret-256-bits
JWT_REFRESH_SECRET=production-refresh-secret-256-bits
SESSION_SECRET=production-session-secret-256-bits

# Security (strict)
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# CORS
ALLOWED_ORIGINS=https://app.example.com,https://admin.example.com

# Monitoring
ENABLE_METRICS=true
METRICS_PORT=9090
```

## Environment Variable Validation

### Validation Schema

```typescript
// config/environment.ts
import { z } from 'zod';

const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().transform(Number).default('3000'),
  HOST: z.string().default('localhost'),
  
  // Database
  DATABASE_URL: z.string().url('Invalid database URL'),
  DATABASE_POOL_SIZE: z.string().transform(Number).default('20'),
  DATABASE_TIMEOUT: z.string().transform(Number).default('30000'),
  
  // Redis
  REDIS_URL: z.string().url().optional(),
  REDIS_POOL_SIZE: z.string().transform(Number).default('10'),
  
  // JWT
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT refresh secret must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('1h'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  
  // Session
  SESSION_SECRET: z.string().min(32, 'Session secret must be at least 32 characters'),
  
  // Security
  BCRYPT_ROUNDS: z.string().transform(Number).default('12'),
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FORMAT: z.enum(['json', 'simple', 'combined']).default('json'),
  
  // Monitoring
  ENABLE_METRICS: z.string().transform(val => val === 'true').default('false'),
  METRICS_PORT: z.string().transform(Number).default('9090'),
  
  // CORS
  ALLOWED_ORIGINS: z.string().optional(),
  
  // File uploads
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_FILE_SIZE: z.string().transform(Number).default('10485760'),
  ALLOWED_FILE_TYPES: z.string().default('image/jpeg,image/png,image/gif')
});

export const env = envSchema.parse(process.env);
```

### Validation Error Handling

```typescript
// config/environment.ts
try {
  export const env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('Environment validation failed:');
    error.errors.forEach((err) => {
      console.error(`  ${err.path.join('.')}: ${err.message}`);
    });
    process.exit(1);
  }
  throw error;
}
```

## Security Best Practices

### 1. Secret Management

**Use Secret Management Services:**
- AWS Secrets Manager
- Azure Key Vault
- HashiCorp Vault
- Kubernetes Secrets

**Example with AWS Secrets Manager:**
```typescript
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

const secretsClient = new SecretsManagerClient({ region: 'us-east-1' });

async function getSecret(secretName: string): Promise<string> {
  const command = new GetSecretValueCommand({ SecretId: secretName });
  const response = await secretsClient.send(command);
  return response.SecretString!;
}

// Usage
const jwtSecret = await getSecret('gambling/jwt-secret');
```

### 2. Environment Isolation

**Separate Environments:**
- Development: Local development
- Staging: Pre-production testing
- Production: Live environment

**Environment-Specific Secrets:**
```bash
# Development
JWT_SECRET=dev-jwt-secret-32-chars

# Staging
JWT_SECRET=staging-jwt-secret-32-chars

# Production
JWT_SECRET=production-jwt-secret-256-bits
```

### 3. Secret Rotation

**Regular Rotation Schedule:**
- JWT secrets: Every 90 days
- Database passwords: Every 180 days
- API keys: Every 365 days

**Rotation Process:**
1. Generate new secret
2. Update environment variables
3. Restart application
4. Verify functionality
5. Remove old secret

### 4. Access Control

**Environment Variable Access:**
- Limit access to production secrets
- Use role-based access control
- Audit secret access
- Monitor secret usage

## Troubleshooting

### Common Issues

#### 1. Missing Environment Variables

**Error**: `Environment validation failed: JWT_SECRET: Required`

**Solution**: Ensure all required environment variables are set.

#### 2. Invalid Environment Variables

**Error**: `Environment validation failed: PORT: Expected number, received string`

**Solution**: Check variable types and formats.

#### 3. Secret Length Issues

**Error**: `JWT_SECRET: String must contain at least 32 character(s)`

**Solution**: Generate longer secrets.

#### 4. Database Connection Issues

**Error**: `Invalid database URL`

**Solution**: Verify DATABASE_URL format and credentials.

### Debugging Commands

```bash
# Check environment variables
printenv | grep -E "(NODE_ENV|PORT|DATABASE_URL|JWT_SECRET)"

# Validate environment
npm run env:validate

# Test database connection
npm run db:test

# Test Redis connection
npm run redis:test
```

This comprehensive environment variables guide ensures proper configuration and security for the gambling backend server across all environments.
