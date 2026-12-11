import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

const publishedWhere = () => ({ status: 'PUBLISHED', publishedAt: { lte: new Date() } });

/**
 * GET /api/articles — published articles, newest first (without full text)
 *   ?limit=6
 */
export async function listArticles(req, res) {
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 50, 100);
  const data = await prisma.article.findMany({
    where: publishedWhere(),
    orderBy: { publishedAt: 'desc' },
    take: limit,
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      coverImageUrl: true,
      videoUrl: true,
      author: true,
      publishedAt: true,
    },
  });
  res.json({ data });
}

/** GET /api/articles/:slug — one published article with full text */
export async function getArticle(req, res) {
  const article = await prisma.article.findFirst({
    where: { slug: req.params.slug, ...publishedWhere() },
  });
  if (!article) throw new HttpError(404, 'Article not found.');
  res.json({ data: article });
}
