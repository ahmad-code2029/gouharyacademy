import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

const PUBLIC_STATUSES = ['OPEN', 'UPCOMING', 'FULL'];

/**
 * GET /api/programs
 * Optional query params:
 *   ?category=Languages   exact match (case-insensitive)
 *   ?level=Beginner       exact match (case-insensitive)
 *   ?status=OPEN          one of OPEN | UPCOMING | FULL
 *   ?featured=true        only featured programs
 *   ?q=ielts              text search in title/description
 *   ?limit=3              max results
 * Response: { data: Program[], filters: { categories: string[], levels: string[] } }
 */
export async function listPrograms(req, res) {
  const { category, level, status, featured, q } = req.query;
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 100, 100);

  const where = { status: { in: PUBLIC_STATUSES } };

  if (category) where.category = { equals: String(category), mode: 'insensitive' };
  if (level) where.level = { equals: String(level), mode: 'insensitive' };
  if (status) {
    const s = String(status).toUpperCase();
    if (!PUBLIC_STATUSES.includes(s)) {
      throw new HttpError(400, `Invalid status. Use one of: ${PUBLIC_STATUSES.join(', ')}`);
    }
    where.status = s;
  }
  if (featured === 'true') where.isFeatured = true;
  if (q) {
    where.OR = [
      { title: { contains: String(q), mode: 'insensitive' } },
      { description: { contains: String(q), mode: 'insensitive' } },
    ];
  }

  const [data, facets] = await Promise.all([
    prisma.program.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      take: limit,
    }),
    prisma.program.findMany({
      where: { status: { in: PUBLIC_STATUSES } },
      select: { category: true, level: true },
    }),
  ]);

  const unique = (arr) => [...new Set(arr)].sort((a, b) => a.localeCompare(b));

  res.json({
    data,
    filters: {
      categories: unique(facets.map((f) => f.category)),
      levels: unique(facets.map((f) => f.level)),
    },
  });
}

/** GET /api/programs/:slug — single program */
export async function getProgram(req, res) {
  const program = await prisma.program.findFirst({
    where: { slug: req.params.slug, status: { in: PUBLIC_STATUSES } },
  });
  if (!program) throw new HttpError(404, 'Program not found.');
  res.json({ data: program });
}
