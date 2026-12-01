import { Redis, RedisOptions } from 'ioredis';

let redisInstance: Redis | null = null;
const allConnections: Set<Redis> = new Set();

export function getRedisOptions(): RedisOptions {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  const isTls = redisUrl.startsWith('rediss://');

  return {
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: false,
    retryStrategy(times) {
      // Exponential backoff with max 10s delay
      const delay = Math.min(times * 200, 10000);
      return delay;
    },
    tls: isTls
      ? { rejectUnauthorized: process.env.REDIS_TLS_REJECT_UNAUTHORIZED !== 'false' }
      : undefined,
  };
}

export function createRedisConnection(): Redis {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  const client = new Redis(redisUrl, getRedisOptions());

  client.on('error', (err) => {
    console.warn('[Redis] Connection warning/error:', err.message);
  });

  allConnections.add(client);
  return client;
}

export function getRedisConnection(): Redis {
  if (!redisInstance) {
    redisInstance = createRedisConnection();

    redisInstance.on('connect', () => {
      console.log('[Redis] Connected successfully to Redis server');
    });

    redisInstance.on('ready', () => {
      console.log('[Redis] Redis client is ready to accept commands');
    });

    redisInstance.on('reconnecting', (time) => {
      console.log(`[Redis] Reconnecting in ${time}ms...`);
    });
  }

  return redisInstance;
}

export async function closeRedisConnection(): Promise<void> {
  const closePromises = Array.from(allConnections).map(async (client) => {
    try {
      await client.quit();
    } catch {
      client.disconnect();
    }
  });

  await Promise.allSettled(closePromises);
  allConnections.clear();
  redisInstance = null;
  console.log('[Redis] All Redis connections cleanly closed');
}

