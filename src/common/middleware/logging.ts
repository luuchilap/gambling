import morgan from 'morgan';
import { Request, Response } from 'express';

// Custom token for request ID
morgan.token('requestId', (req: Request) => {
  return (req as any).requestId || 'unknown';
});

// Custom token for response time in milliseconds
morgan.token('responseTime', (_req: Request, res: Response) => {
  return res.get('X-Response-Time') || '0';
});

// Custom format
const morganFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms - :requestId';

// Create morgan middleware
export const morganMiddleware = morgan(morganFormat, {
  stream: {
    write: (message: string) => {
      // Import logger dynamically to allow mocking
      const logger = require('@/config/logger').default;
      logger.info(message.trim());
    },
  },
});

// Request ID middleware
export const requestIdMiddleware = (req: Request, res: Response, next: any) => {
  const requestId = Math.random().toString(36).substring(2, 15);
  (req as any).requestId = requestId;
  res.set('X-Request-ID', requestId);
  next();
};
