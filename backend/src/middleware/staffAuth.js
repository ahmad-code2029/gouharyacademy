import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import prisma from '../db/prisma.js';
import { HttpError } from './errorHandler.js';

/**
 * Two kinds of staff can use /api/admin/*:
 *
 *   SUPER_ADMIN  → sends the ADMIN_API_KEY in the  x-admin-key  header
 *   MANAGER      → signs in with email + password and sends the returned JWT
 *                  in the  Authorization: Bearer <token>  header
 *
 * After a guard runs, `req.staff` describes who is calling:
 *   { role: 'SUPER_ADMIN', name: 'Super Admin' }
 *   { role: 'MANAGER', managerId, name, email }
 */

export const ROLES = { SUPER_ADMIN: 'SUPER_ADMIN', MANAGER: 'MANAGER' };
export const MAX_MANAGERS = 4;

const unauthorized = (res, message = 'Please sign in to continue.') => res.status(401).json({ error: message });

/** Constant-time comparison of a provided key with ADMIN_API_KEY. */
export function isValidAdminKey(provided) {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected || !provided) return false;
  const a = crypto.createHash('sha256').update(String(provided)).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new HttpError(500, 'Server misconfigured: JWT_SECRET is missing or shorter than 32 characters.');
  }
  return secret;
}

/** Creates a signed login token for a manager. */
export function signManagerToken(manager) {
  return jwt.sign(
    { role: ROLES.MANAGER, managerId: manager.id, name: manager.name, v: manager.tokenVersion },
    jwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '12h' },
  );
}

/** Allows the Super Admin AND active managers. */
export async function requireStaffAuth(req, res, next) {
  try {
    // 1) Super Admin via admin key
    const key = req.get('x-admin-key');
    if (key) {
      if (!process.env.ADMIN_API_KEY) {
        return res.status(500).json({ error: 'Server misconfigured: ADMIN_API_KEY is not set.' });
      }
      if (!isValidAdminKey(key)) return unauthorized(res, 'Invalid admin key.');
      req.staff = { role: ROLES.SUPER_ADMIN, name: 'Super Admin' };
      return next();
    }

    // 2) Manager via JWT
    const match = (req.get('authorization') || '').match(/^Bearer\s+(.+)$/i);
    if (!match) return unauthorized(res);

    let payload;
    try {
      payload = jwt.verify(match[1], jwtSecret());
    } catch (err) {
      if (err.status === 500) throw err;
      return unauthorized(res, 'Your session has expired. Please sign in again.');
    }
    if (payload.role !== ROLES.MANAGER || !payload.managerId) return unauthorized(res);

    // Check the database every time so suspensions / password resets apply immediately
    const manager = await prisma.manager.findUnique({
      where: { id: payload.managerId },
      select: { id: true, name: true, email: true, isActive: true, tokenVersion: true },
    });
    if (!manager || manager.tokenVersion !== payload.v) {
      return unauthorized(res, 'Your session is no longer valid. Please sign in again.');
    }
    if (!manager.isActive) return unauthorized(res, 'Your account has been suspended. Contact the Super Admin.');

    req.staff = { role: ROLES.MANAGER, managerId: manager.id, name: manager.name, email: manager.email };
    return next();
  } catch (err) {
    return next(err);
  }
}

/** Only the Super Admin (must run AFTER requireStaffAuth). */
export function requireSuperAdmin(req, res, next) {
  if (req.staff?.role === ROLES.SUPER_ADMIN) return next();
  return res.status(403).json({ error: 'Only the Super Admin can do this.' });
}
