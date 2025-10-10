# Database Documentation

## Overview

The gambling backend server uses PostgreSQL as the primary database with Prisma ORM for database management. This document provides comprehensive information about the database schema, relationships, migrations, and management procedures.

## Database Schema

### Entity Relationship Diagram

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

### Core Entities

#### User
Primary entity representing user accounts.

```sql
CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT UNIQUE NOT NULL,
  "username" TEXT UNIQUE NOT NULL,
  "password" TEXT NOT NULL,
  "firstName" TEXT,
  "lastName" TEXT,
  "dateOfBirth" TIMESTAMP,
  "phoneNumber" TEXT,
  "country" TEXT,
  "isEmailVerified" BOOLEAN DEFAULT false,
  "isPhoneVerified" BOOLEAN DEFAULT false,
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Unique identifier (UUID)
- `email`: User's email address (unique)
- `username`: User's username (unique)
- `password`: Hashed password
- `firstName`: User's first name
- `lastName`: User's last name
- `dateOfBirth`: User's date of birth
- `phoneNumber`: User's phone number
- `country`: User's country code
- `isEmailVerified`: Email verification status
- `isPhoneVerified`: Phone verification status
- `isActive`: Account status
- `createdAt`: Account creation timestamp
- `updatedAt`: Last update timestamp

**Indexes:**
- Primary key: `id`
- Unique: `email`, `username`
- Performance: `createdAt`, `isActive`

#### Wallet
Financial account for each user.

```sql
CREATE TABLE "Wallet" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "balance" DECIMAL(10,2) DEFAULT 0.00,
  "bonusBalance" DECIMAL(10,2) DEFAULT 0.00,
  "currency" TEXT DEFAULT 'USD',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);
```

**Fields:**
- `id`: Unique identifier (UUID)
- `userId`: Foreign key to User
- `balance`: Main account balance
- `bonusBalance`: Bonus/credit balance
- `currency`: Currency code (USD, EUR, etc.)
- `createdAt`: Wallet creation timestamp
- `updatedAt`: Last update timestamp

**Indexes:**
- Primary key: `id`
- Foreign key: `userId`
- Performance: `currency`

#### Session
User authentication sessions.

```sql
CREATE TABLE "Session" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "token" TEXT UNIQUE NOT NULL,
  "expiresAt" TIMESTAMP NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);
```

**Fields:**
- `id`: Unique identifier (UUID)
- `userId`: Foreign key to User
- `token`: JWT refresh token
- `expiresAt`: Token expiration timestamp
- `createdAt`: Session creation timestamp

**Indexes:**
- Primary key: `id`
- Unique: `token`
- Foreign key: `userId`
- Performance: `expiresAt`

#### Transaction
Financial transaction records.

```sql
CREATE TABLE "Transaction" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "amount" DECIMAL(10,2) NOT NULL,
  "currency" TEXT DEFAULT 'USD',
  "status" TEXT DEFAULT 'pending',
  "paymentMethod" TEXT,
  "bankAccount" TEXT,
  "recipientId" TEXT,
  "description" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
  FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE SET NULL
);
```

**Fields:**
- `id`: Unique identifier (UUID)
- `userId`: Foreign key to User
- `type`: Transaction type (deposit, withdrawal, transfer, bet, win)
- `amount`: Transaction amount
- `currency`: Currency code
- `status`: Transaction status (pending, completed, failed, cancelled)
- `paymentMethod`: Payment method used
- `bankAccount`: Bank account (masked)
- `recipientId`: Recipient user ID (for transfers)
- `description`: Transaction description
- `createdAt`: Transaction timestamp

**Indexes:**
- Primary key: `id`
- Foreign key: `userId`, `recipientId`
- Performance: `type`, `status`, `createdAt`

#### CasinoSession
Casino game session records.

```sql
CREATE TABLE "CasinoSession" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "gameType" TEXT NOT NULL,
  "betAmount" DECIMAL(10,2) NOT NULL,
  "winAmount" DECIMAL(10,2) DEFAULT 0.00,
  "symbols" JSONB,
  "status" TEXT DEFAULT 'active',
  "startedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);
```

**Fields:**
- `id`: Unique identifier (UUID)
- `userId`: Foreign key to User
- `gameType`: Game type (slots, poker, blackjack)
- `betAmount`: Amount wagered
- `winAmount`: Amount won
- `symbols`: Game symbols (JSON)
- `status`: Session status (active, completed, cancelled)
- `startedAt`: Session start timestamp
- `completedAt`: Session completion timestamp

**Indexes:**
- Primary key: `id`
- Foreign key: `userId`
- Performance: `gameType`, `status`, `startedAt`

## Database Relationships

### One-to-One Relationships

#### User ↔ Wallet
- Each user has exactly one wallet
- Each wallet belongs to exactly one user
- Relationship: `User.id` → `Wallet.userId`

### One-to-Many Relationships

#### User → Sessions
- Each user can have multiple sessions
- Each session belongs to exactly one user
- Relationship: `User.id` → `Session.userId`

#### User → Transactions
- Each user can have multiple transactions
- Each transaction belongs to exactly one user
- Relationship: `User.id` → `Transaction.userId`

#### User → CasinoSessions
- Each user can have multiple casino sessions
- Each casino session belongs to exactly one user
- Relationship: `User.id` → `CasinoSession.userId`

#### User → Transactions (Recipient)
- Each user can be a recipient of multiple transactions
- Each transaction can have one recipient
- Relationship: `User.id` → `Transaction.recipientId`

## Database Constraints

### Primary Keys
- All tables use UUID primary keys
- Primary keys are immutable and unique

### Foreign Keys
- All foreign keys have proper referential integrity
- Cascade deletes for dependent records
- Set NULL for optional relationships

### Unique Constraints
- `User.email`: Email addresses must be unique
- `User.username`: Usernames must be unique
- `Session.token`: Session tokens must be unique

### Check Constraints
- `Transaction.amount`: Must be positive
- `Wallet.balance`: Must be non-negative
- `Wallet.bonusBalance`: Must be non-negative
- `CasinoSession.betAmount`: Must be positive
- `CasinoSession.winAmount`: Must be non-negative

## Data Types and Precision

### Decimal Precision
- Financial amounts: `DECIMAL(10,2)` (8 digits before decimal, 2 after)
- Maximum value: 99,999,999.99
- Minimum value: -99,999,999.99

### Text Fields
- Email: VARCHAR(255)
- Username: VARCHAR(50)
- Names: VARCHAR(100)
- Phone: VARCHAR(20)
- Country: VARCHAR(3)
- Currency: VARCHAR(3)

### JSON Fields
- `CasinoSession.symbols`: JSONB for efficient querying
- Supports complex game state storage
- Indexed for performance

## Database Indexes

### Primary Indexes
- All tables have primary key indexes
- Automatically created by PostgreSQL

### Foreign Key Indexes
- All foreign key columns are indexed
- Improves join performance
- Enforces referential integrity

### Performance Indexes
- `User.createdAt`: For user registration queries
- `User.isActive`: For active user queries
- `Transaction.createdAt`: For transaction history
- `Transaction.type`: For transaction filtering
- `Transaction.status`: For transaction status queries
- `CasinoSession.startedAt`: For game history
- `CasinoSession.gameType`: For game filtering
- `Session.expiresAt`: For session cleanup

### Composite Indexes
- `(userId, createdAt)`: For user-specific time-based queries
- `(userId, type, status)`: For transaction filtering
- `(userId, gameType, startedAt)`: For game history

## Database Migrations

### Migration Files
Located in `prisma/migrations/` directory.

### Migration Commands
```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database
npx prisma migrate reset

# Generate Prisma client
npx prisma generate
```

### Migration Best Practices
1. **Always backup before migrations**
2. **Test migrations on staging first**
3. **Use descriptive migration names**
4. **Avoid breaking changes in production**
5. **Include rollback procedures**

## Database Seeding

### Seed Data
Located in `prisma/seed.ts`.

### Seed Commands
```bash
# Run seed script
npx prisma db seed

# Reset and seed
npx prisma migrate reset
```

### Seed Data Types
- **Test Users**: For development and testing
- **Sample Transactions**: For testing financial operations
- **Game Sessions**: For testing casino functionality
- **Admin Users**: For system administration

## Database Backup and Recovery

### Backup Procedures
```bash
# Full database backup
pg_dump -h localhost -U username -d gambling_db > backup.sql

# Schema only backup
pg_dump -h localhost -U username -d gambling_db --schema-only > schema.sql

# Data only backup
pg_dump -h localhost -U username -d gambling_db --data-only > data.sql
```

### Recovery Procedures
```bash
# Restore from backup
psql -h localhost -U username -d gambling_db < backup.sql

# Restore schema
psql -h localhost -U username -d gambling_db < schema.sql

# Restore data
psql -h localhost -U username -d gambling_db < data.sql
```

## Database Performance

### Query Optimization
- Use appropriate indexes
- Avoid N+1 queries
- Use database transactions
- Implement connection pooling

### Monitoring
- Query performance analysis
- Index usage monitoring
- Connection pool monitoring
- Database size monitoring

### Performance Tuning
```sql
-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM "User" WHERE "email" = 'test@example.com';

-- Check index usage
SELECT schemaname, tablename, attname, n_distinct, correlation 
FROM pg_stats WHERE tablename = 'User';

-- Monitor slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC;
```

## Database Security

### Access Control
- Role-based access control
- Principle of least privilege
- Regular access reviews
- Audit logging

### Data Encryption
- Encryption at rest
- Encryption in transit
- Secure key management
- Regular key rotation

### Backup Security
- Encrypted backups
- Secure backup storage
- Access control for backups
- Regular backup testing

## Database Maintenance

### Regular Maintenance Tasks
1. **Index Maintenance**: Rebuild fragmented indexes
2. **Statistics Updates**: Update table statistics
3. **Vacuum Operations**: Clean up dead tuples
4. **Log Rotation**: Manage log file sizes
5. **Performance Monitoring**: Monitor query performance

### Maintenance Commands
```sql
-- Update statistics
ANALYZE;

-- Vacuum tables
VACUUM ANALYZE;

-- Reindex tables
REINDEX TABLE "User";

-- Check database size
SELECT pg_size_pretty(pg_database_size('gambling_db'));
```

## Database Monitoring

### Key Metrics
- **Connection Count**: Active database connections
- **Query Performance**: Slow query identification
- **Index Usage**: Index efficiency monitoring
- **Disk Usage**: Database size monitoring
- **Lock Contention**: Lock wait times

### Monitoring Tools
- **pg_stat_statements**: Query performance
- **pg_stat_activity**: Active connections
- **pg_stat_user_tables**: Table statistics
- **pg_stat_user_indexes**: Index statistics

### Alerting
- High connection count
- Slow query detection
- Disk space warnings
- Lock contention alerts
- Failed connection attempts

## Database Scaling

### Vertical Scaling
- Increase CPU and memory
- Upgrade storage performance
- Optimize database configuration
- Implement connection pooling

### Horizontal Scaling
- Read replicas for read operations
- Database sharding by user ID
- Partitioning by date ranges
- Load balancing across instances

### Scaling Strategies
```sql
-- Create read replica
CREATE SUBSCRIPTION replica_subscription 
CONNECTION 'host=replica-server port=5432 dbname=gambling_db user=replica_user' 
PUBLICATION gambling_publication;

-- Partition tables by date
CREATE TABLE "Transaction_2024" PARTITION OF "Transaction"
FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
```

## Database Troubleshooting

### Common Issues

#### Connection Issues
- **Too many connections**: Increase max_connections
- **Connection timeouts**: Check network connectivity
- **Authentication failures**: Verify user credentials

#### Performance Issues
- **Slow queries**: Analyze and optimize queries
- **Lock contention**: Identify blocking queries
- **Index bloat**: Rebuild fragmented indexes

#### Data Issues
- **Data corruption**: Restore from backup
- **Referential integrity**: Fix orphaned records
- **Data inconsistencies**: Audit and correct data

### Troubleshooting Commands
```sql
-- Check active connections
SELECT * FROM pg_stat_activity;

-- Identify blocking queries
SELECT * FROM pg_locks WHERE NOT granted;

-- Check database size
SELECT pg_size_pretty(pg_database_size('gambling_db'));

-- Analyze table statistics
SELECT schemaname, tablename, n_tup_ins, n_tup_upd, n_tup_del 
FROM pg_stat_user_tables;
```

## Database Documentation

### Schema Documentation
- Entity relationship diagrams
- Table and column descriptions
- Index documentation
- Constraint documentation

### API Documentation
- Database connection strings
- Connection pool configuration
- Transaction management
- Error handling

### Operational Documentation
- Backup and recovery procedures
- Monitoring and alerting
- Performance tuning
- Security procedures

This comprehensive database documentation ensures proper understanding and management of the gambling backend database system.
