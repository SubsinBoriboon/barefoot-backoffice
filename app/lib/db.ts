import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPostgres } from '@prisma/adapter-postgresql';

// Singleton pattern for PrismaClient
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Create PostgreSQL adapter for direct database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPostgres(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' 
      ? ['error', 'warn'] 
      : ['error'],
  });

// Log database connection on initialization (server-side only)
// Don't call $connect() explicitly - Prisma manages connection pool automatically
if (typeof window === 'undefined' && process.env.NODE_ENV === 'development') {
  // Only log once when module first loads
  if (!globalForPrisma.prisma) {
    const dbUrl = process.env.DATABASE_URL;
    const maskedUrl = dbUrl 
      ? dbUrl.replace(/:\/\/[^:]+:[^@]+@/, '://***:***@')
      : 'N/A';
    console.log('[DB] ✅ PrismaClient initialized:', maskedUrl);
    console.log('[DB] Connection will be established automatically when needed');
  }
}

// Prevent multiple instances in development
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Graceful shutdown (only in production or on actual shutdown)
// Don't disconnect on beforeExit in development (Next.js hot reload triggers this)
if (typeof window === 'undefined' && typeof process !== 'undefined') {
  // Only register shutdown handlers, don't disconnect on beforeExit in dev
  const shutdown = async () => {
    console.log('[DB] Closing database connection...');
    await prisma.$disconnect();
    console.log('[DB] Database connection closed');
  };

  // Only register SIGINT and SIGTERM (actual shutdown signals)
  // Don't use beforeExit in development (triggers on hot reload)
  if (process.env.NODE_ENV === 'production') {
    process.on('beforeExit', shutdown);
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

export default prisma;
