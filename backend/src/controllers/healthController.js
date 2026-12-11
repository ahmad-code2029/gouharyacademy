import prisma from '../db/prisma.js';

/** GET /api/health — API + database connectivity check */
export async function getHealth(req, res) {
  const startedAt = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'ok',
      api: 'up',
      database: 'connected',
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[health] database check failed:', err.message);
    res.status(503).json({
      status: 'degraded',
      api: 'up',
      database: 'unreachable',
      timestamp: new Date().toISOString(),
    });
  }
}
