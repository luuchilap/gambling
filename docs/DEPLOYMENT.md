# Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the gambling backend server to production environments. It covers various deployment strategies, infrastructure requirements, and operational procedures.

## Deployment Strategies

### 1. Container Deployment (Recommended)

#### Docker Setup

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Change ownership
RUN chown -R nodejs:nodejs /app
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node dist/health-check.js

# Start application
CMD ["node", "dist/index.js"]
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - JWT_SECRET=${JWT_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
      - SESSION_SECRET=${SESSION_SECRET}
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/v1/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:13
    environment:
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:6-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

#### Deployment Commands

```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f app

# Scale application
docker-compose up -d --scale app=3

# Update application
docker-compose pull
docker-compose up -d
```

### 2. Cloud Platform Deployment

#### AWS Deployment

**ECS Task Definition:**
```json
{
  "family": "gambling-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "gambling-backend",
      "image": "your-registry/gambling-backend:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "DATABASE_URL",
          "value": "postgresql://user:pass@rds-endpoint:5432/gambling_db"
        }
      ],
      "secrets": [
        {
          "name": "JWT_SECRET",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:jwt-secret"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/gambling-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

**Application Load Balancer:**
```yaml
# ALB Configuration
TargetGroup:
  Type: AWS::ElasticLoadBalancingV2::TargetGroup
  Properties:
    Name: gambling-backend-tg
    Port: 3000
    Protocol: HTTP
    VpcId: !Ref VPC
    HealthCheckPath: /api/v1/health
    HealthCheckIntervalSeconds: 30
    HealthCheckTimeoutSeconds: 5
    HealthyThresholdCount: 2
    UnhealthyThresholdCount: 3
```

#### Google Cloud Platform

**Cloud Run Service:**
```yaml
apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: gambling-backend
  annotations:
    run.googleapis.com/ingress: all
spec:
  template:
    metadata:
      annotations:
        autoscaling.knative.dev/maxScale: "10"
        autoscaling.knative.dev/minScale: "1"
    spec:
      containers:
      - image: gcr.io/project/gambling-backend:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-secret
              key: url
        resources:
          limits:
            cpu: "1"
            memory: "1Gi"
```

#### Azure Container Instances

**Azure Container Instance:**
```yaml
apiVersion: 2018-10-01
location: eastus
name: gambling-backend
properties:
  containers:
  - name: gambling-backend
    properties:
      image: your-registry/gambling-backend:latest
      ports:
      - port: 3000
        protocol: TCP
      environmentVariables:
      - name: NODE_ENV
        value: production
      - name: DATABASE_URL
        secureValue: postgresql://user:pass@server:5432/db
      resources:
        requests:
          cpu: 1
          memoryInGb: 1
  osType: Linux
  restartPolicy: Always
```

### 3. Traditional Server Deployment

#### Ubuntu Server Setup

**System Requirements:**
- Ubuntu 20.04 LTS or higher
- Node.js 18+
- PostgreSQL 13+
- Redis 6+
- Nginx (optional)

**Installation Steps:**

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Install Redis
sudo apt install redis-server

# Install PM2
sudo npm install -g pm2

# Create application user
sudo useradd -m -s /bin/bash gambling
sudo usermod -aG sudo gambling
```

**Application Deployment:**

```bash
# Clone repository
git clone <repository-url> /opt/gambling-backend
cd /opt/gambling-backend

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Set up environment
cp .env.example .env
# Edit .env with production values

# Set up database
npx prisma migrate deploy
npx prisma generate

# Start application with PM2
pm2 start dist/index.js --name gambling-backend
pm2 startup
pm2 save
```

**Nginx Configuration:**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL Configuration
    ssl_certificate /etc/ssl/certs/your-domain.crt;
    ssl_certificate_key /etc/ssl/private/your-domain.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";

    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Infrastructure Requirements

### Minimum Requirements

**Development:**
- CPU: 1 core
- RAM: 2GB
- Storage: 20GB SSD
- Network: 100 Mbps

**Production:**
- CPU: 2 cores
- RAM: 4GB
- Storage: 100GB SSD
- Network: 1 Gbps

### Recommended Requirements

**Small Production:**
- CPU: 4 cores
- RAM: 8GB
- Storage: 200GB SSD
- Network: 1 Gbps

**Large Production:**
- CPU: 8 cores
- RAM: 16GB
- Storage: 500GB SSD
- Network: 10 Gbps

### Database Requirements

**PostgreSQL:**
- Version: 13 or higher
- CPU: 2+ cores
- RAM: 4GB+
- Storage: 100GB+ SSD
- Connections: 100+

**Redis:**
- Version: 6 or higher
- CPU: 1+ core
- RAM: 2GB+
- Storage: 10GB+ SSD
- Persistence: AOF + RDB

## Environment Configuration

### Production Environment Variables

```bash
# Application
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database
DATABASE_URL=postgresql://username:password@hostname:5432/gambling_db
DATABASE_POOL_SIZE=20
DATABASE_TIMEOUT=30000

# Redis
REDIS_URL=redis://username:password@hostname:6379
REDIS_POOL_SIZE=10

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-256-bits
JWT_REFRESH_SECRET=your-super-secret-refresh-key-256-bits
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Session
SESSION_SECRET=your-super-secret-session-key-256-bits

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# Monitoring
ENABLE_METRICS=true
METRICS_PORT=9090
```

### Security Configuration

**SSL/TLS:**
- Use strong ciphers
- Enable HSTS
- Regular certificate renewal
- Perfect Forward Secrecy

**Firewall Rules:**
```bash
# Allow HTTP/HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Allow SSH
ufw allow 22/tcp

# Allow database (internal only)
ufw allow from 10.0.0.0/8 to any port 5432

# Allow Redis (internal only)
ufw allow from 10.0.0.0/8 to any port 6379

# Enable firewall
ufw enable
```

## Database Setup

### PostgreSQL Configuration

**postgresql.conf:**
```conf
# Connection Settings
max_connections = 100
shared_buffers = 256MB
effective_cache_size = 1GB

# Memory Settings
work_mem = 4MB
maintenance_work_mem = 64MB

# Checkpoint Settings
checkpoint_completion_target = 0.9
wal_buffers = 16MB

# Logging
log_destination = 'stderr'
logging_collector = on
log_directory = 'pg_log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_rotation_age = 1d
log_rotation_size = 100MB
log_min_duration_statement = 1000
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
```

**pg_hba.conf:**
```conf
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             postgres                                peer
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
host    gambling_db     gambling_user   10.0.0.0/8              md5
```

### Redis Configuration

**redis.conf:**
```conf
# Network
bind 127.0.0.1
port 6379
tcp-backlog 511
timeout 0
tcp-keepalive 300

# Memory
maxmemory 2gb
maxmemory-policy allkeys-lru

# Persistence
save 900 1
save 300 10
save 60 10000
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb
dir /var/lib/redis

# AOF
appendonly yes
appendfilename "appendonly.aof"
appendfsync everysec
no-appendfsync-on-rewrite no
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
```

## Monitoring and Logging

### Application Monitoring

**Health Checks:**
```javascript
// health-check.js
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/v1/health',
  method: 'GET'
};

const req = http.request(options, (res) => {
  if (res.statusCode === 200) {
    process.exit(0);
  } else {
    process.exit(1);
  }
});

req.on('error', () => {
  process.exit(1);
});

req.end();
```

**Prometheus Metrics:**
```javascript
// metrics.js
const prometheus = require('prom-client');

const register = new prometheus.Registry();

// Custom metrics
const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const httpRequestTotal = new prometheus.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

module.exports = { register, httpRequestDuration, httpRequestTotal };
```

### Logging Configuration

**Winston Logger:**
```javascript
// logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

module.exports = logger;
```

### Monitoring Stack

**Grafana Dashboard:**
```json
{
  "dashboard": {
    "title": "Gambling Backend Metrics",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{route}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      }
    ]
  }
}
```

## Backup and Recovery

### Database Backup

**Automated Backup Script:**
```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/opt/backups"
DB_NAME="gambling_db"
DB_USER="gambling_user"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Full database backup
pg_dump -h localhost -U $DB_USER -d $DB_NAME > $BACKUP_DIR/gambling_db_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/gambling_db_$DATE.sql

# Remove old backups (keep 7 days)
find $BACKUP_DIR -name "gambling_db_*.sql.gz" -mtime +7 -delete

# Upload to S3 (optional)
aws s3 cp $BACKUP_DIR/gambling_db_$DATE.sql.gz s3://your-backup-bucket/
```

**Cron Job:**
```bash
# Add to crontab
0 2 * * * /opt/scripts/backup.sh
```

### Application Backup

**Code Backup:**
```bash
#!/bin/bash
# code-backup.sh

BACKUP_DIR="/opt/backups/code"
APP_DIR="/opt/gambling-backend"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup
tar -czf $BACKUP_DIR/gambling-backend_$DATE.tar.gz -C $APP_DIR .

# Upload to S3
aws s3 cp $BACKUP_DIR/gambling-backend_$DATE.tar.gz s3://your-backup-bucket/code/
```

### Recovery Procedures

**Database Recovery:**
```bash
# Stop application
pm2 stop gambling-backend

# Restore database
gunzip -c /opt/backups/gambling_db_20240101_020000.sql.gz | psql -h localhost -U gambling_user -d gambling_db

# Start application
pm2 start gambling-backend
```

**Application Recovery:**
```bash
# Stop application
pm2 stop gambling-backend

# Restore code
tar -xzf /opt/backups/code/gambling-backend_20240101_020000.tar.gz -C /opt/gambling-backend

# Install dependencies
cd /opt/gambling-backend
npm ci --only=production

# Build application
npm run build

# Start application
pm2 start gambling-backend
```

## Security Considerations

### Application Security

**Security Headers:**
```javascript
// security.js
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

**Rate Limiting:**
```javascript
// rate-limiter.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);
```

### Infrastructure Security

**SSL/TLS Configuration:**
```nginx
# nginx.conf
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
ssl_prefer_server_ciphers off;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
```

**Firewall Rules:**
```bash
# UFW Configuration
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

## Scaling Strategies

### Horizontal Scaling

**Load Balancer Configuration:**
```nginx
# nginx.conf
upstream gambling_backend {
    server 10.0.1.10:3000;
    server 10.0.1.11:3000;
    server 10.0.1.12:3000;
}

server {
    location / {
        proxy_pass http://gambling_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**Auto-scaling Configuration:**
```yaml
# kubernetes-hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: gambling-backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: gambling-backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

### Database Scaling

**Read Replicas:**
```sql
-- Create read replica
CREATE SUBSCRIPTION replica_subscription 
CONNECTION 'host=replica-server port=5432 dbname=gambling_db user=replica_user' 
PUBLICATION gambling_publication;
```

**Connection Pooling:**
```javascript
// database.js
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

## Troubleshooting

### Common Issues

**Application Won't Start:**
```bash
# Check logs
pm2 logs gambling-backend

# Check environment variables
pm2 show gambling-backend

# Restart application
pm2 restart gambling-backend
```

**Database Connection Issues:**
```bash
# Test database connection
psql -h localhost -U gambling_user -d gambling_db -c "SELECT 1;"

# Check database status
sudo systemctl status postgresql

# Check database logs
sudo tail -f /var/log/postgresql/postgresql-13-main.log
```

**Performance Issues:**
```bash
# Check system resources
htop
iostat -x 1
free -h

# Check application metrics
curl http://localhost:3000/api/v1/health
```

### Monitoring Commands

**System Monitoring:**
```bash
# CPU usage
top -p $(pgrep -f "node dist/index.js")

# Memory usage
ps aux | grep node

# Disk usage
df -h
du -sh /opt/gambling-backend

# Network connections
netstat -tulpn | grep :3000
```

**Application Monitoring:**
```bash
# PM2 status
pm2 status
pm2 monit

# Application logs
pm2 logs gambling-backend --lines 100

# Database connections
psql -h localhost -U gambling_user -d gambling_db -c "SELECT count(*) FROM pg_stat_activity;"
```

This comprehensive deployment guide ensures successful production deployment of the gambling backend server with proper monitoring, security, and scalability considerations.
