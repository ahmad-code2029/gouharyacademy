import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { parseFields, uniqueSlug } from '../utils/fields.js';
import {
  ACADEMY_FIELDS,
  ANNOUNCEMENT_FIELDS,
  ARTICLE_FIELDS,
  PROGRAM_FIELDS,
  TEACHER_FIELDS,
  ACHIEVEMENT_FIELDS,
} from './contentSpecs.js';

/** Validate a request body or throw a 422 with per-field messages. */
function validated(body, spec, partial) {
  const { data, errors } = parseFields(body, spec, { partial });
  if (Object.keys(errors).length) {
    throw new HttpError(422, 'Please correct the highlighted fields.', errors);
  }
  return data;
}

/* ============================================================================
 *  PROGRAMS   /api/admin/programs
 * ========================================================================== */

export async function listAllPrograms(req, res) {
  const data = await prisma.program.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    include: { _count: { select: { inquiries: true } } },
  });
  res.json({ data });
}

export async function createProgram(req, res) {
  const data = validated(req.body, PROGRAM_FIELDS, false);
  data.slug = await uniqueSlug(prisma.program, data.slug || data.title);
  const program = await prisma.program.create({ data });
  res.status(201).json({ data: program });
}

export async function updateProgram(req, res) {
  const data = validated(req.body, PROGRAM_FIELDS, true);
  if ('slug' in data) {
    data.slug = await uniqueSlug(prisma.program, data.slug || data.title || 'program', req.params.id);
  }
  const program = await prisma.program.update({ where: { id: req.params.id }, data });
  res.json({ data: program });
}

export async function deleteProgram(req, res) {
  // Inquiries keep their "programInterest" text; their programId becomes null.
  await prisma.program.delete({ where: { id: req.params.id } });
  res.status(204).end();
}

/* ============================================================================
 *  ARTICLES   /api/admin/articles
 * ========================================================================== */

export async function listAllArticles(req, res) {
  const data = await prisma.article.findMany({ orderBy: [{ updatedAt: 'desc' }] });
  res.json({ data });
}

export async function createArticle(req, res) {
  const data = validated(req.body, ARTICLE_FIELDS, false);
  data.slug = await uniqueSlug(prisma.article, data.slug || data.title);
  if (data.status === 'PUBLISHED' && !data.publishedAt) data.publishedAt = new Date();
  const article = await prisma.article.create({ data });
  res.status(201).json({ data: article });
}

export async function updateArticle(req, res) {
  const data = validated(req.body, ARTICLE_FIELDS, true);
  if ('slug' in data) {
    data.slug = await uniqueSlug(prisma.article, data.slug || data.title || 'article', req.params.id);
  }
  if (data.status === 'PUBLISHED' && !data.publishedAt) {
    const current = await prisma.article.findUnique({
      where: { id: req.params.id },
      select: { publishedAt: true },
    });
    if (!current) throw new HttpError(404, 'Article not found.');
    data.publishedAt = current.publishedAt ?? new Date();
  }
  const article = await prisma.article.update({ where: { id: req.params.id }, data });
  res.json({ data: article });
}

export async function deleteArticle(req, res) {
  await prisma.article.delete({ where: { id: req.params.id } });
  res.status(204).end();
}

/* ============================================================================
 *  ANNOUNCEMENTS   /api/admin/announcements
 * ========================================================================== */

export async function listAllAnnouncements(req, res) {
  const data = await prisma.announcement.findMany({
    orderBy: [{ pinned: 'desc' }, { publishedAt: 'desc' }],
  });
  res.json({ data });
}

export async function createAnnouncement(req, res) {
  const data = validated(req.body, ANNOUNCEMENT_FIELDS, false);
  if (!data.publishedAt) delete data.publishedAt; // DB default = now
  if (!('isPublished' in req.body)) data.isPublished = true;
  const item = await prisma.announcement.create({ data });
  res.status(201).json({ data: item });
}

export async function updateAnnouncement(req, res) {
  const data = validated(req.body, ANNOUNCEMENT_FIELDS, true);
  if ('publishedAt' in data && !data.publishedAt) delete data.publishedAt;
  const item = await prisma.announcement.update({ where: { id: req.params.id }, data });
  res.json({ data: item });
}

export async function deleteAnnouncement(req, res) {
  await prisma.announcement.delete({ where: { id: req.params.id } });
  res.status(204).end();
}

/* ============================================================================
 *  ACADEMY INFO   /api/admin/academy
 * ========================================================================== */

export async function getAcademyAdmin(req, res) {
  const academy = await prisma.academyInfo.findUnique({ where: { id: 1 } });
  res.json({ data: academy });
}

export async function updateAcademy(req, res) {
  const data = validated(req.body, ACADEMY_FIELDS, true);
  const existing = await prisma.academyInfo.findUnique({ where: { id: 1 }, select: { id: true } });
  if (!existing) {
    // First save ever: make sure required fields are present
    const full = validated(req.body, ACADEMY_FIELDS, false);
    const created = await prisma.academyInfo.create({ data: { id: 1, ...full } });
    return res.json({ data: created });
  }
  const academy = await prisma.academyInfo.update({ where: { id: 1 }, data });
  res.json({ data: academy });
}

/* ============================================================================
 *  Simple CRUD factory — used for Teachers and Achievements.
 *  To manage a new table from /admin: add a spec in contentSpecs.js and call crud().
 * ========================================================================== */

function crud(getModel, spec, orderBy) {
  return {
    list: async (req, res) => {
      res.json({ data: await getModel().findMany({ orderBy }) });
    },
    create: async (req, res) => {
      const data = validated(req.body, spec, false);
      res.status(201).json({ data: await getModel().create({ data }) });
    },
    update: async (req, res) => {
      const data = validated(req.body, spec, true);
      res.json({ data: await getModel().update({ where: { id: req.params.id }, data }) });
    },
    remove: async (req, res) => {
      await getModel().delete({ where: { id: req.params.id } });
      res.status(204).end();
    },
  };
}

export const teachersAdmin = crud(() => prisma.teacher, TEACHER_FIELDS, [{ sortOrder: 'asc' }, { createdAt: 'asc' }]);
export const achievementsAdmin = crud(() => prisma.achievement, ACHIEVEMENT_FIELDS, [{ date: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }]);
