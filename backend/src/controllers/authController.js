import bcrypt from 'bcryptjs';
import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { ROLES, isValidAdminKey, signManagerToken } from '../middleware/staffAuth.js';

// Compared against when the email does not exist, so response times stay similar
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

/**
 * POST /api/auth/login
 *   Super Admin: { "adminKey": "..." }                → { staff }
 *   Manager:     { "email": "...", "password": "..." } → { token, staff }
 */
export async function login(req, res) {
  const { adminKey, email, password } = req.body || {};

  if (adminKey !== undefined) {
    if (!isValidAdminKey(adminKey)) throw new HttpError(401, 'Invalid admin key.');
    return res.json({ staff: { role: ROLES.SUPER_ADMIN, name: 'Super Admin' } });
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  const pass = String(password || '');
  if (!cleanEmail || !pass) throw new HttpError(400, 'Please enter your email and password.');

  const manager = await prisma.manager.findUnique({ where: { email: cleanEmail } });
  const ok = await bcrypt.compare(pass, manager?.passwordHash || DUMMY_HASH);

  if (!manager || !ok) throw new HttpError(401, 'Wrong email or password.');
  if (!manager.isActive) throw new HttpError(403, 'Your account has been suspended. Contact the Super Admin.');

  await prisma.manager.update({ where: { id: manager.id }, data: { lastLoginAt: new Date() } });

  res.json({
    token: signManagerToken(manager),
    staff: { role: ROLES.MANAGER, id: manager.id, name: manager.name, email: manager.email },
  });
}

/** GET /api/admin/me — who is signed in */
export function me(req, res) {
  res.json({ staff: req.staff });
}
