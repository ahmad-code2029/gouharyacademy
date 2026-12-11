import { Prisma } from '@prisma/client';

/** Wraps async route handlers so rejected promises reach the error handler. */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/** Simple HTTP error with a status code. */
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  // Prisma: record not found (update/delete on a missing id)
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
    return res.status(404).json({ error: 'Record not found.' });
  }

  // Prisma: cannot reach the database
  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error('[db] connection error:', err.message);
    return res.status(503).json({ error: 'Database unavailable. Please try again later.' });
  }

  console.error('[error]', err);
  return res.status(500).json({ error: 'Internal server error.' });
}
