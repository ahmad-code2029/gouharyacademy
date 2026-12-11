import crypto from 'node:crypto';

/**
 * Protects /api/admin/* routes.
 * Clients must send the admin key in the `x-admin-key` header.
 * Uses a constant-time comparison to avoid timing attacks.
 */
export function requireAdminKey(req, res, next) {
  const expected = process.env.ADMIN_API_KEY;

  if (!expected) {
    return res
      .status(500)
      .json({ error: 'Server misconfigured: ADMIN_API_KEY is not set.' });
  }

  const provided = req.get('x-admin-key') ?? '';

  // Hash both values so the buffers always have equal length for timingSafeEqual
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();

  if (!provided || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing admin key.' });
  }

  return next();
}
