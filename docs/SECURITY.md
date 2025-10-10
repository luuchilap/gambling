# Security Guide

## Overview

This document outlines the comprehensive security measures implemented in the gambling backend server. It covers authentication, authorization, data protection, input validation, and security best practices.

## Security Architecture

### Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Applications                      │
│  (Web App, Mobile App, Admin Dashboard, Third-party APIs)   │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTPS/TLS
┌─────────────────────▼───────────────────────────────────────┐
│                    Load Balancer                           │
│              (SSL Termination, DDoS Protection)          │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                  API Gateway                                │
│            (Rate Limiting, CORS, Security Headers)        │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                Express.js Server                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Auth      │ │   Input     │ │   Rate      │   ...     │
│  │ Middleware  │ │ Validation  │ │ Limiting    │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                Business Logic Layer                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ Controllers │ │  Services    │ │  Utilities  │           │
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

## Authentication & Authorization

### JWT Authentication

**Token Structure:**
```typescript
// Access Token Payload
interface AccessTokenPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

// Refresh Token Payload
interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
  iat: number;
  exp: number;
}
```

**Token Generation:**
```typescript
// Access Token
const accessToken = sign(
  { 
    userId: user.id,
    email: user.email,
    role: user.role 
  },
  process.env.JWT_SECRET!,
  { 
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    issuer: 'gambling-backend',
    audience: 'gambling-app'
  }
);

// Refresh Token
const refreshToken = sign(
  { 
    userId: user.id,
    tokenId: uuidv4() 
  },
  process.env.JWT_REFRESH_SECRET!,
  { 
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    issuer: 'gambling-backend',
    audience: 'gambling-app'
  }
);
```

**Token Validation:**
```typescript
// Middleware for token validation
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Access token required',
          statusCode: 401
        }
      });
    }

    const decoded = verify(token, process.env.JWT_SECRET!) as AccessTokenPayload;
    
    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, isActive: true }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid or expired token',
          statusCode: 401
        }
      });
    }

    req.user = { id: decoded.userId, email: decoded.email, role: decoded.role };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Invalid token',
        statusCode: 401
      }
    });
  }
};
```

### Session Management

**Session Storage:**
```typescript
// Session creation
export const createSession = async (userId: string, refreshToken: string) => {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  return await prisma.session.create({
    data: {
      userId,
      token: refreshToken,
      expiresAt
    }
  });
};

// Session validation
export const validateSession = async (token: string) => {
  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: { select: { id: true, isActive: true } } }
  });

  if (!session || !session.user.isActive || session.expiresAt < new Date()) {
    return null;
  }

  return session;
};
```

**Session Cleanup:**
```typescript
// Cleanup expired sessions
export const cleanupExpiredSessions = async () => {
  await prisma.session.deleteMany({
    where: {
      expiresAt: {
        lt: new Date()
      }
    }
  });
};

// Revoke all user sessions
export const revokeAllUserSessions = async (userId: string) => {
  await prisma.session.deleteMany({
    where: { userId }
  });
};
```

## Password Security

### Password Hashing

**bcrypt Implementation:**
```typescript
import bcrypt from 'bcryptjs';

// Hash password
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
  return await bcrypt.hash(password, saltRounds);
};

// Verify password
export const verifyPassword = async (
  password: string, 
  hashedPassword: string
): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};
```

**Password Requirements:**
```typescript
// Password validation schema
const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password must be less than 100 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
    'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
  );
```

### Password Reset

**Secure Password Reset:**
```typescript
// Generate reset token
export const generateResetToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

// Store reset token with expiration
export const storeResetToken = async (email: string, token: string) => {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiration

  await prisma.passwordReset.create({
    data: {
      email,
      token,
      expiresAt
    }
  });
};

// Validate reset token
export const validateResetToken = async (token: string) => {
  const resetRecord = await prisma.passwordReset.findUnique({
    where: { token }
  });

  if (!resetRecord || resetRecord.expiresAt < new Date()) {
    return null;
  }

  return resetRecord;
};
```

## Input Validation & Sanitization

### Request Validation

**Zod Schema Validation:**
```typescript
// User registration validation
export const registerSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .max(255, 'Email too long'),
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be less than 20 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  firstName: z.string()
    .min(1, 'First name is required')
    .max(50, 'First name too long')
    .regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters and spaces'),
  lastName: z.string()
    .min(1, 'Last name is required')
    .max(50, 'Last name too long')
    .regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters and spaces'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long'),
  confirmPassword: z.string(),
  dateOfBirth: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format')
    .refine((date) => {
      const birthDate = new Date(date);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 18;
    }, 'Must be at least 18 years old'),
  country: z.string()
    .length(2, 'Country code must be 2 characters')
    .regex(/^[A-Z]{2}$/, 'Country code must be uppercase letters')
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});
```

**Input Sanitization:**
```typescript
// HTML sanitization
import DOMPurify from 'isomorphic-dompurify';

export const sanitizeInput = (input: string): string => {
  return DOMPurify.sanitize(input, { 
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
};

// SQL injection prevention (Prisma handles this)
// XSS prevention
export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html);
};
```

### File Upload Security

**File Upload Validation:**
```typescript
// File upload middleware
export const validateFileUpload = (req: Request, res: Response, next: NextFunction) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!req.file) {
    return next();
  }

  // Check file type
  if (!allowedTypes.includes(req.file.mimetype)) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Invalid file type',
        statusCode: 400
      }
    });
  }

  // Check file size
  if (req.file.size > maxSize) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'File too large',
        statusCode: 400
      }
    });
  }

  next();
};
```

## Rate Limiting & DDoS Protection

### Rate Limiting Implementation

**General Rate Limiting:**
```typescript
import rateLimit from 'express-rate-limit';

// General API rate limiting
export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: {
      message: 'Too many requests from this IP, please try again later',
      statusCode: 429
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: {
        message: 'Rate limit exceeded',
        statusCode: 429,
        retryAfter: Math.round(req.rateLimit.resetTime / 1000)
      }
    });
  }
});
```

**Authentication Rate Limiting:**
```typescript
// Stricter rate limiting for auth endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: {
    success: false,
    error: {
      message: 'Too many authentication attempts, please try again later',
      statusCode: 429
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});
```

**Dynamic Rate Limiting:**
```typescript
// Dynamic rate limiting based on user behavior
export const dynamicRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: (req) => {
    // Higher limits for authenticated users
    if (req.user) {
      return 200;
    }
    return 50;
  },
  keyGenerator: (req) => {
    // Use user ID for authenticated users, IP for anonymous
    return req.user ? req.user.id : req.ip;
  }
});
```

### DDoS Protection

**Request Size Limiting:**
```typescript
// Limit request body size
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Custom middleware for additional protection
export const requestSizeLimiter = (req: Request, res: Response, next: NextFunction) => {
  const contentLength = parseInt(req.headers['content-length'] || '0');
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (contentLength > maxSize) {
    return res.status(413).json({
      success: false,
      error: {
        message: 'Request entity too large',
        statusCode: 413
      }
    });
  }

  next();
};
```

## Data Protection

### Encryption

**Data Encryption at Rest:**
```typescript
// Encrypt sensitive data before storing
import crypto from 'crypto';

const algorithm = 'aes-256-gcm';
const secretKey = process.env.ENCRYPTION_KEY!;

export const encrypt = (text: string): { encrypted: string; iv: string; tag: string } => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(algorithm, secretKey);
  cipher.setAAD(Buffer.from('gambling-backend', 'utf8'));
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    tag: tag.toString('hex')
  };
};

export const decrypt = (encrypted: string, iv: string, tag: string): string => {
  const decipher = crypto.createDecipher(algorithm, secretKey);
  decipher.setAAD(Buffer.from('gambling-backend', 'utf8'));
  decipher.setAuthTag(Buffer.from(tag, 'hex'));
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};
```

**Database Connection Encryption:**
```typescript
// Prisma configuration with SSL
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL + '?sslmode=require'
    }
  }
});
```

### Data Masking

**Sensitive Data Masking:**
```typescript
// Mask sensitive data in responses
export const maskSensitiveData = (user: any) => {
  return {
    ...user,
    email: user.email.replace(/(.{2}).*(@.*)/, '$1***$2'),
    phoneNumber: user.phoneNumber ? user.phoneNumber.replace(/(.{3}).*(.{4})/, '$1***$2') : null,
    // Remove sensitive fields
    password: undefined,
    resetToken: undefined
  };
};
```

## Security Headers

### HTTP Security Headers

**Helmet Configuration:**
```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

**Custom Security Headers:**
```typescript
// Additional security headers
app.use((req, res, next) => {
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // XSS Protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions Policy
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  next();
});
```

## CORS Configuration

### CORS Security

**CORS Configuration:**
```typescript
import cors from 'cors';

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
```

## Audit Logging

### Security Event Logging

**Audit Log Implementation:**
```typescript
// Audit log service
export const auditLog = {
  async logSecurityEvent(
    userId: string,
    event: string,
    details: any,
    ipAddress: string,
    userAgent: string
  ) {
    await prisma.auditLog.create({
      data: {
        userId,
        event,
        details: JSON.stringify(details),
        ipAddress,
        userAgent,
        timestamp: new Date()
      }
    });
  },

  async logAuthenticationAttempt(
    email: string,
    success: boolean,
    ipAddress: string,
    userAgent: string
  ) {
    await this.logSecurityEvent(
      null,
      'authentication_attempt',
      { email, success },
      ipAddress,
      userAgent
    );
  },

  async logFinancialTransaction(
    userId: string,
    transactionType: string,
    amount: number,
    ipAddress: string
  ) {
    await this.logSecurityEvent(
      userId,
      'financial_transaction',
      { transactionType, amount },
      ipAddress,
      'system'
    );
  }
};
```

**Security Event Types:**
```typescript
enum SecurityEvent {
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILURE = 'login_failure',
  LOGOUT = 'logout',
  PASSWORD_CHANGE = 'password_change',
  ACCOUNT_LOCKED = 'account_locked',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  FINANCIAL_TRANSACTION = 'financial_transaction',
  DATA_ACCESS = 'data_access',
  ADMIN_ACTION = 'admin_action'
}
```

## Vulnerability Management

### Security Scanning

**Dependency Vulnerability Scanning:**
```bash
# Install security scanner
npm install -g audit-ci

# Run security audit
npm audit

# Fix vulnerabilities
npm audit fix

# Check for known vulnerabilities
npx audit-ci --config audit-ci.json
```

**Code Security Analysis:**
```bash
# Install security linter
npm install -g eslint-plugin-security

# Run security linting
npx eslint . --ext .ts --config .eslintrc.security.js
```

### Security Testing

**Security Test Suite:**
```typescript
// Security tests
describe('Security Tests', () => {
  it('should prevent SQL injection', async () => {
    const maliciousInput = "'; DROP TABLE users; --";
    
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: maliciousInput,
        password: 'password'
      });
    
    expect(response.status).toBe(400);
  });

  it('should prevent XSS attacks', async () => {
    const maliciousInput = '<script>alert("xss")</script>';
    
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'test@example.com',
        username: maliciousInput,
        password: 'password123'
      });
    
    expect(response.status).toBe(400);
  });

  it('should enforce rate limiting', async () => {
    const requests = Array(10).fill().map(() => 
      request(app).post('/api/v1/auth/login')
    );
    
    const responses = await Promise.all(requests);
    const rateLimited = responses.filter(r => r.status === 429);
    
    expect(rateLimited.length).toBeGreaterThan(0);
  });
});
```

## Incident Response

### Security Incident Procedures

**Incident Response Plan:**
1. **Detection**: Monitor logs and alerts
2. **Assessment**: Determine severity and impact
3. **Containment**: Isolate affected systems
4. **Investigation**: Analyze the incident
5. **Recovery**: Restore normal operations
6. **Lessons Learned**: Document and improve

**Security Monitoring:**
```typescript
// Security monitoring middleware
export const securityMonitor = (req: Request, res: Response, next: NextFunction) => {
  const suspiciousPatterns = [
    /script/i,
    /union.*select/i,
    /drop.*table/i,
    /insert.*into/i,
    /delete.*from/i
  ];

  const requestBody = JSON.stringify(req.body);
  const requestQuery = JSON.stringify(req.query);

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(requestBody) || pattern.test(requestQuery)) {
      // Log suspicious activity
      logger.warn('Suspicious activity detected', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        url: req.url,
        method: req.method,
        body: requestBody,
        query: requestQuery
      });

      return res.status(400).json({
        success: false,
        error: {
          message: 'Invalid request',
          statusCode: 400
        }
      });
    }
  }

  next();
};
```

## Compliance & Regulations

### Data Protection Compliance

**GDPR Compliance:**
- Data minimization
- Right to be forgotten
- Data portability
- Consent management
- Data breach notification

**PCI DSS Compliance:**
- Secure network architecture
- Strong access control
- Regular security testing
- Information security policy
- Network monitoring

### Security Policies

**Access Control Policy:**
- Principle of least privilege
- Regular access reviews
- Multi-factor authentication
- Session management
- Account lockout policies

**Data Handling Policy:**
- Data classification
- Encryption requirements
- Data retention policies
- Secure disposal procedures
- Third-party data sharing

This comprehensive security guide ensures the gambling backend server maintains the highest security standards and protects user data and financial transactions.
