import bcrypt from 'bcryptjs';
import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { MAX_MANAGERS } from '../middleware/staffAuth.js';

// Fields that are safe to send to the browser (never passwordHash / tokenVersion)
const SAFE = { id: true, name: true, email: true, isActive: true, lastLoginAt: true, createdAt: true, updatedAt: true };
/** Extra safety: strip secret fields even if a query forgets `select`. */
const safe = ({ passwordHash, tokenVersion, ...rest }) => rest; // eslint-disable-line no-unused-vars

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(body, { creating }) {
  const errors = {};
  const data = {};

  if (creating || 'name' in body) {
    const name = String(body.name ?? '').trim();
    if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters.';
    else data.name = name;
  }
  if (creating || 'email' in body) {
    const email = String(body.email ?? '').trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 160) errors.email = 'Please enter a valid email address.';
    else data.email = email;
  }
  const password = String(body.password ?? '');
  if (creating || password) {
    if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
    else if (password.length > 72) errors.password = 'Password must be at most 72 characters.';
    else data.password = password;
  }
  if ('isActive' in body) data.isActive = body.isActive === true || body.isActive === 'true';

  if (Object.keys(errors).length) throw new HttpError(422, 'Please correct the highlighted fields.', errors);
  return data;
}

async function ensureEmailFree(email, ignoreId) {
  const existing = await prisma.manager.findUnique({ where: { email }, select: { id: true } });
  if (existing && existing.id !== ignoreId) {
    throw new HttpError(409, 'A manager with this email already exists.', { email: 'This email is already used.' });
  }
}

/** GET /api/admin/managers */
export async function listManagers(req, res) {
  const data = await prisma.manager.findMany({ orderBy: { createdAt: 'asc' }, select: SAFE });
  res.json({ data: data.map(safe), meta: { count: data.length, max: MAX_MANAGERS } });
}

/** POST /api/admin/managers — body: { name, email, password, isActive? } */
export async function createManager(req, res) {
  const count = await prisma.manager.count();
  if (count >= MAX_MANAGERS) {
    throw new HttpError(409, `You already have ${MAX_MANAGERS} managers — the maximum. Remove one before adding another.`);
  }

  const { password, ...data } = validate(req.body || {}, { creating: true });
  await ensureEmailFree(data.email);

  const manager = await prisma.manager.create({
    data: { ...data, isActive: data.isActive ?? true, passwordHash: await bcrypt.hash(password, 10) },
    select: SAFE,
  });
  res.status(201).json({ data: safe(manager) });
}

/** PATCH /api/admin/managers/:id — body: any of { name, email, isActive, password } */
export async function updateManager(req, res) {
  const { password, ...data } = validate(req.body || {}, { creating: false });

  const current = await prisma.manager.findUnique({ where: { id: req.params.id }, select: { id: true, isActive: true } });
  if (!current) throw new HttpError(404, 'Manager not found.');
  if (data.email) await ensureEmailFree(data.email, current.id);

  const update = { ...data };
  // Password reset or suspension → log the manager out everywhere
  if (password || (data.isActive === false && current.isActive)) update.tokenVersion = { increment: 1 };
  if (password) update.passwordHash = await bcrypt.hash(password, 10);

  const manager = await prisma.manager.update({ where: { id: current.id }, data: update, select: SAFE });
  res.json({ data: safe(manager) });
}

/** DELETE /api/admin/managers/:id */
export async function deleteManager(req, res) {
  await prisma.manager.delete({ where: { id: req.params.id } });
  res.status(204).end();
}
