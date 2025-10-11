# Multi-stage production build
FROM node:18-alpine AS base
WORKDIR /app

# Install dependencies (with or without lockfile)
FROM base AS deps
WORKDIR /app
# Copy package manifests; package-lock.json is optional
COPY package.json package-lock.json* ./
# Install deps: prefer npm ci when lockfile exists, otherwise npm install
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Build stage
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Generate Prisma client and build TS (with alias rewrite)
RUN npx prisma generate
RUN npm run build

# Prune devDependencies for smaller runtime image (but keep ts-node for seeding)
FROM base AS prune
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
RUN npm prune --omit=dev && npm install ts-node tsconfig-paths --save-dev && npm install @types/node --save-dev

# Runtime stage
FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Copy production node_modules, dist and prisma artifacts
COPY --from=prune /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./

# Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

EXPOSE 3000
CMD ["node", "dist/index.js"]
