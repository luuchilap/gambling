import { createClient, RedisClientType } from 'redis';
import { env } from './environment';
import logger from './logger';

const redisClient: RedisClientType = createClient({
  url: env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries: number) => {
      if (retries > 10) {
        logger.error('Redis connection failed after 10 retries');
        return new Error('Redis connection failed');
      }
      return Math.min(retries * 100, 3000);
    },
  },
});

redisClient.on('error', (error: Error) => {
  logger.error('Redis client error:', error);
});

redisClient.on('connect', () => {
  logger.info('Redis client connected');
});

redisClient.on('ready', () => {
  logger.info('Redis client ready');
});

redisClient.on('end', () => {
  logger.warn('Redis client connection ended');
});

// Connect to Redis
redisClient.connect().catch((error: Error) => {
  logger.error('Failed to connect to Redis:', error);
});

export default redisClient;
