import { PrismaClient } from '@prisma/client';

/**
 * Single, shared PrismaClient instance.
 *
 * - In development, `node --watch` re-imports modules on every restart of the
 *   process, but tools such as serverless runtimes or hot-reloaders may load the
 *   module several times in one process. Caching the client on `globalThis`
 *   guarantees only ONE connection pool exists, so the cloud pooler
 *   (Supabase Supavisor / Neon PgBouncer) is never exhausted.
 * - At runtime Prisma uses DATABASE_URL (pooled). DIRECT_URL is only used by
 *   the Prisma CLI for migrations and seeding.
 */
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__gouharyPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__gouharyPrisma = prisma;
}

export default prisma;
