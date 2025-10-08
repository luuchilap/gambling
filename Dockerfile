# Multi-stage build for production optimization
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Build stage
FROM base AS builder
WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build the application
RUN npm run build

# Production stage
FROM base AS runner
WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 gambling

# Copy built application
COPY --from=builder --chown=gambling:nodejs /app/dist ./dist
COPY --from=builder --chown=gambling:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=gambling:nodejs /app/package*.json ./
COPY --from=builder --chown=gambling:nodejs /app/prisma ./prisma

# Create logs directory
RUN mkdir -p logs && chown gambling:nodejs logs

# Switch to non-root user
USER gambling

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["npm", "start"]
