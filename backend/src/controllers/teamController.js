import prisma from '../db/prisma.js';

/** GET /api/teachers — visible teachers in display order */
export async function listTeachers(req, res) {
  const data = await prisma.teacher.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  res.json({ data });
}

/**
 * GET /api/achievements — visible achievements, newest first
 *   ?featured=true   only the ones marked "show on home page"
 *   ?limit=6
 */
export async function listAchievements(req, res) {
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 50, 100);
  const where = { isVisible: true };
  if (req.query.featured === 'true') where.isFeatured = true;
  const data = await prisma.achievement.findMany({
    where,
    orderBy: [{ date: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
    take: limit,
  });
  res.json({ data });
}
