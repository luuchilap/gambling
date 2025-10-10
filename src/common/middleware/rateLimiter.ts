import rateLimit from 'express-rate-limit';
import { env } from '../../config/environment';

export const createRateLimiter = (windowMs?: number, max?: number) => {
  return rateLimit({
    windowMs: windowMs || env.RATE_LIMIT_WINDOW_MS,
    max: max || env.RATE_LIMIT_MAX_REQUESTS,
    message: {
      success: false,
      error: {
        message: 'Too many requests, please try again later',
        statusCode: 429,
      },
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        error: {
          message: 'Too many requests, please try again later',
          statusCode: 429,
        },
      });
    },
  });
};

export const authRateLimiter = createRateLimiter(15 * 60 * 1000, 5); // 5 attempts per 15 minutes
export const generalRateLimiter = createRateLimiter();
export const strictRateLimiter = createRateLimiter(60 * 1000, 10); // 10 requests per minute
