import multer from 'multer';
import sharp from 'sharp';
import prisma from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

/*
 * Picture uploads from the admin dashboard.
 *  - Accepts JPG, PNG, WebP, GIF, AVIF, HEIC (iPhone) up to 15 MB
 *  - Rotates phone photos the right way, shrinks to max 1600px, converts to WebP
 *  - Saves the result in PostgreSQL (Media table) and returns a URL:  /api/media/<id>
 *  - SVG is refused on purpose (it can contain scripts)
 */

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_SIDE = 1600;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/heic', 'image/heif'];

export const uploadSingle = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    return cb(new HttpError(415, 'Please choose a picture (JPG, PNG, WebP, GIF or HEIC).'));
  },
}).single('file');

/** Wraps multer so its errors become friendly JSON messages. */
export function handleUpload(req, res, next) {
  uploadSingle(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') return next(new HttpError(413, 'This picture is too large (max 15 MB).'));
    return next(err instanceof HttpError ? err : new HttpError(400, err.message));
  });
}

const publicUrl = (id) => `/api/media/${id}`;
const meta = (m) => ({
  id: m.id,
  url: publicUrl(m.id),
  filename: m.filename,
  mimeType: m.mimeType,
  size: m.size,
  width: m.width,
  height: m.height,
  uploadedBy: m.uploadedBy,
  createdAt: m.createdAt,
});

/** POST /api/admin/media  (multipart/form-data, field "file") */
export async function uploadMedia(req, res) {
  if (!req.file) throw new HttpError(400, 'No picture received. Please choose a file.');

  let output;
  let info;
  try {
    const isGif = req.file.mimetype === 'image/gif';
    const pipeline = sharp(req.file.buffer, { animated: isGif, failOn: 'error' })
      .rotate() // respect phone orientation (EXIF)
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true });
    ({ data: output, info } = await pipeline.webp({ quality: 82, effort: 4 }).toBuffer({ resolveWithObject: true }));
  } catch (err) {
    console.error('[media] could not process image:', err.message);
    throw new HttpError(422, 'This file could not be read as a picture. Try saving it as JPG or PNG.');
  }

  const filename = String(req.file.originalname || 'image').replace(/[^\p{L}\p{N}._ -]/gu, '').slice(0, 120) || 'image';
  const media = await prisma.media.create({
    data: {
      filename,
      mimeType: 'image/webp',
      size: output.length,
      width: info.width,
      height: info.pageHeight || info.height,
      data: output,
      uploadedBy: req.staff?.name || 'Staff',
    },
  });

  res.status(201).json({ data: meta(media) });
}

/** GET /api/admin/media — library of uploaded pictures (newest first, without file data) */
export async function listMedia(req, res) {
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 60, 200);
  const items = await prisma.media.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, filename: true, mimeType: true, size: true, width: true, height: true, uploadedBy: true, createdAt: true },
  });
  res.json({ data: items.map(meta) });
}

/** DELETE /api/admin/media/:id */
export async function deleteMedia(req, res) {
  await prisma.media.delete({ where: { id: req.params.id } });
  res.status(204).end();
}

/** GET /api/media/:id — public picture (cached by browsers for a year; ids never change) */
export async function serveMedia(req, res) {
  const media = await prisma.media.findUnique({
    where: { id: req.params.id },
    select: { data: true, mimeType: true, size: true },
  });
  if (!media) throw new HttpError(404, 'Picture not found.');

  res.set({
    'Content-Type': media.mimeType,
    'Content-Length': String(media.size),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(Buffer.from(media.data));
}
