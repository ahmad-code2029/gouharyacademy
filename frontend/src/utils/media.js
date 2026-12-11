/**
 * Turns a stored picture address into one the browser can load.
 *
 *   /api/media/abc123   → uploaded picture, served by the backend
 *                         → becomes  http://localhost:5000/api/media/abc123
 *   /images/photo.jpg   → file in frontend/public — used as is
 *   https://…           → picture on another website — used as is
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

export function mediaUrl(src) {
  if (!src) return src;
  if (src.startsWith('/api/')) return `${API_BASE}${src}`;
  return src;
}

/** True for addresses of uploaded pictures (used by the article formatter). */
export const isUploadedMedia = (src) => /^(https?:\/\/[^\s]+)?\/api\/media\/[\w-]+$/i.test(src || '');
