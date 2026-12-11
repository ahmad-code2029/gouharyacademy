import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

/** GET /api/academy — academy profile + latest published announcements */
export async function getAcademy(req, res) {
  const limit = Math.min(Number.parseInt(req.query.announcements, 10) || 6, 20);

  const [academy, announcements] = await Promise.all([
    prisma.academyInfo.findUnique({ where: { id: 1 } }),
    prisma.announcement.findMany({
      where: { isPublished: true },
      orderBy: [{ pinned: 'desc' }, { publishedAt: 'desc' }],
      take: limit,
    }),
  ]);

  if (!academy) {
    throw new HttpError(404, 'Academy info not found. Did you run `npx prisma db seed`?');
  }

  res.json({ academy, announcements });
}
