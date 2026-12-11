import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { validateInquiry, INQUIRY_STATUSES } from '../utils/validateInquiry.js';

/* ============================================================================
 *  PUBLIC
 * ========================================================================== */

/** POST /api/inquiries — save a student inquiry / enrolment request */
export async function createInquiry(req, res) {
  // Honeypot: real users never fill the hidden "website" field.
  if (req.body?.website) {
    return res.status(201).json({ message: 'Thank you! We will contact you soon.' });
  }

  const { data, errors } = validateInquiry(req.body);
  if (Object.keys(errors).length) {
    throw new HttpError(422, 'Please correct the highlighted fields.', errors);
  }

  let programInterest = null;
  if (data.programId) {
    const program = await prisma.program.findUnique({
      where: { id: data.programId },
      select: { id: true, title: true },
    });
    if (!program) {
      throw new HttpError(422, 'Please correct the highlighted fields.', {
        programId: 'Selected program does not exist.',
      });
    }
    programInterest = program.title;
  }

  const inquiry = await prisma.inquiry.create({
    data: { ...data, programInterest },
    select: { id: true, fullName: true, programInterest: true, createdAt: true },
  });

  res.status(201).json({
    message: 'Thank you! Your inquiry has been received. We will contact you soon.',
    data: inquiry,
  });
}

/* ============================================================================
 *  ADMIN (protected by requireAdminKey)
 * ========================================================================== */

/**
 * GET /api/admin/inquiries
 *   ?status=NEW|CONTACTED|ENROLLED|ARCHIVED|ALL
 *   ?q=search in name / email
 *   ?page=1&pageSize=50
 * Always sorted newest first.
 */
export async function listInquiries(req, res) {
  const status = String(req.query.status || 'ALL').toUpperCase();
  const q = String(req.query.q || '').trim();
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(Number.parseInt(req.query.pageSize, 10) || 50, 1), 200);

  if (status !== 'ALL' && !INQUIRY_STATUSES.includes(status)) {
    throw new HttpError(400, `Invalid status. Use ALL or one of: ${INQUIRY_STATUSES.join(', ')}`);
  }

  const where = {};
  if (status !== 'ALL') where.status = status;
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [data, total, grouped] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        program: { select: { id: true, title: true, slug: true } },
        _count: { select: { messages: true } },
      },
    }),
    prisma.inquiry.count({ where }),
    prisma.inquiry.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);

  const counts = { ALL: 0, NEW: 0, CONTACTED: 0, ENROLLED: 0, ARCHIVED: 0 };
  for (const g of grouped) {
    counts[g.status] = g._count._all;
    counts.ALL += g._count._all;
  }

  res.json({
    data,
    meta: { total, page, pageSize, totalPages: Math.max(Math.ceil(total / pageSize), 1) },
    counts,
  });
}

/** PATCH /api/admin/inquiries/:id — body: { status } */
export async function updateInquiryStatus(req, res) {
  const status = String(req.body?.status || '').toUpperCase();
  if (!INQUIRY_STATUSES.includes(status)) {
    throw new HttpError(400, `Invalid status. Use one of: ${INQUIRY_STATUSES.join(', ')}`);
  }

  const updated = await prisma.inquiry.update({
    where: { id: req.params.id },
    data: { status },
    include: { program: { select: { id: true, title: true, slug: true } } },
  });

  res.json({ data: updated });
}

/** DELETE /api/admin/inquiries/:id */
export async function deleteInquiry(req, res) {
  await prisma.inquiry.delete({ where: { id: req.params.id } });
  res.status(204).end();
}
