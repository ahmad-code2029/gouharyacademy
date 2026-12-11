import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { isEmailConfigured, sendEmail } from '../utils/mailer.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CHANNELS = ['EMAIL', 'WHATSAPP'];

function validate(body = {}) {
  const errors = {};
  const s = (k) => (body[k] == null ? '' : String(body[k]).trim());

  const channel = s('channel').toUpperCase() || 'EMAIL';
  const data = {
    channel,
    recipientName: s('recipientName'),
    recipientEmail: s('recipientEmail').toLowerCase() || null,
    recipientPhone: s('recipientPhone') || null,
    subject: s('subject'),
    body: s('body'),
    inquiryId: s('inquiryId') || null,
  };

  if (!CHANNELS.includes(channel)) errors.channel = 'Choose Email or WhatsApp.';
  if (data.recipientName.length < 2 || data.recipientName.length > 120) errors.recipientName = 'Please enter the student’s name.';
  if (channel === 'EMAIL') {
    if (!data.recipientEmail || !EMAIL_RE.test(data.recipientEmail)) errors.recipientEmail = 'Please enter a valid email address.';
    if (!data.subject) errors.subject = 'Please enter a subject.';
  }
  if (channel === 'WHATSAPP') {
    const digits = (data.recipientPhone || '').replace(/\D/g, '');
    if (digits.length < 7) errors.recipientPhone = 'Please enter a phone number with country code.';
    if (!data.subject) data.subject = 'WhatsApp message';
  }
  if (data.subject.length > 200) errors.subject = 'Subject is too long (max 200 characters).';
  if (!data.body) errors.body = 'Please write a message.';
  else if (data.body.length > 10000) errors.body = 'Message is too long (max 10,000 characters).';

  if (Object.keys(errors).length) throw new HttpError(422, 'Please correct the highlighted fields.', errors);
  return data;
}

/**
 * GET /api/admin/messages
 *   ?q=search name/email/subject  ?channel=EMAIL|WHATSAPP  ?inquiryId=…  ?limit=100
 */
export async function listMessages(req, res) {
  const q = String(req.query.q || '').trim();
  const channel = String(req.query.channel || '').toUpperCase();
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 100, 300);

  const where = {};
  if (CHANNELS.includes(channel)) where.channel = channel;
  if (req.query.inquiryId) where.inquiryId = String(req.query.inquiryId);
  if (q) {
    where.OR = [
      { recipientName: { contains: q, mode: 'insensitive' } },
      { recipientEmail: { contains: q, mode: 'insensitive' } },
      { subject: { contains: q, mode: 'insensitive' } },
    ];
  }

  const data = await prisma.studentMessage.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { inquiry: { select: { id: true, fullName: true, status: true } } },
  });
  res.json({ data, meta: { emailConfigured: isEmailConfigured() } });
}

/**
 * POST /api/admin/messages
 * body: { channel, recipientName, recipientEmail, recipientPhone, subject, body, inquiryId? }
 *
 * EMAIL    → sent now through SMTP, logged as SENT or FAILED
 * WHATSAPP → the admin page opens WhatsApp with the text ready; this call logs it
 * Replies to an inquiry move it from NEW to CONTACTED.
 */
export async function createMessage(req, res) {
  const data = validate(req.body);

  let inquiry = null;
  if (data.inquiryId) {
    inquiry = await prisma.inquiry.findUnique({ where: { id: data.inquiryId }, select: { id: true, status: true } });
    if (!inquiry) throw new HttpError(422, 'The linked inquiry no longer exists.', { inquiryId: 'Inquiry not found.' });
  }

  let status = 'SENT';
  let errorMessage = null;

  if (data.channel === 'EMAIL') {
    if (!isEmailConfigured()) {
      status = 'FAILED';
      errorMessage = 'Email sending is not set up yet. Add the SMTP settings to backend/.env and restart the server.';
    } else {
      try {
        const academy = await prisma.academyInfo.findUnique({ where: { id: 1 }, select: { name: true } });
        await sendEmail({
          to: data.recipientEmail,
          toName: data.recipientName,
          subject: data.subject,
          text: data.body,
          academyName: academy?.name || 'Gouhary Academy',
        });
      } catch (err) {
        console.error('[mail] send failed:', err.message);
        status = 'FAILED';
        errorMessage = `Email could not be sent: ${err.message}`.slice(0, 500);
      }
    }
  }

  const message = await prisma.studentMessage.create({
    data: {
      ...data,
      status,
      errorMessage,
      sentByName: req.staff.name,
      sentByRole: req.staff.role,
    },
    include: { inquiry: { select: { id: true, fullName: true, status: true } } },
  });

  let inquiryStatus = inquiry?.status ?? null;
  if (status === 'SENT' && inquiry?.status === 'NEW') {
    await prisma.inquiry.update({ where: { id: inquiry.id }, data: { status: 'CONTACTED' } });
    inquiryStatus = 'CONTACTED';
    if (message.inquiry) message.inquiry.status = 'CONTACTED';
  }

  if (status === 'FAILED') {
    return res.status(502).json({ error: errorMessage, data: message, inquiryStatus });
  }
  res.status(201).json({ data: message, inquiryStatus });
}

/** DELETE /api/admin/messages/:id — remove a log entry */
export async function deleteMessage(req, res) {
  await prisma.studentMessage.delete({ where: { id: req.params.id } });
  res.status(204).end();
}
