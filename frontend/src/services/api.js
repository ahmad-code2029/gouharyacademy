/**
 * All communication with the database goes through the Express REST API.
 * Never import backend / Prisma code into the frontend.
 */
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

// Signed-in staff session (sessionStorage): { key } for Super Admin or { token } for a Manager, plus { staff }
export const ADMIN_AUTH_STORAGE = 'gouhary_admin_auth';
/** @deprecated kept so old imports don't break */
export const ADMIN_KEY_STORAGE = ADMIN_AUTH_STORAGE;

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, headers = {}, signal } = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}/api${path}`, {
      method,
      signal,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Cannot reach the server. Please check your connection and try again.', 0);
  }

  if (res.status === 204) return null;

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(payload.error || `Request failed (${res.status})`, res.status, payload.details);
  }
  return payload;
}

const toQuery = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'ALL'),
  ).toString();
  return qs ? `?${qs}` : '';
};

/* ---------------------------- Public endpoints ---------------------------- */

export const getHealth = (opts) => request('/health', opts);

/** @returns {Promise<{academy: object, announcements: object[]}>} */
export const getAcademy = (opts) => request('/academy', opts);

/** @returns {Promise<{data: object[], filters: {categories: string[], levels: string[]}}>} */
export const getPrograms = (params, opts) => request(`/programs${toQuery(params)}`, opts);

export const createInquiry = (data) => request('/inquiries', { method: 'POST', body: data });

/* ----------------------------- Admin endpoints ---------------------------- */

/**
 * `auth` is the signed-in session:
 *   Super Admin → { key }    sent as  x-admin-key
 *   Manager     → { token }  sent as  Authorization: Bearer …
 * (A plain string is treated as an admin key, for backwards compatibility.)
 */
const adminHeaders = (auth) => {
  if (!auth) return {};
  if (typeof auth === 'string') return { 'x-admin-key': auth };
  if (auth.token) return { Authorization: `Bearer ${auth.token}` };
  return { 'x-admin-key': auth.key };
};

/** POST /api/auth/login — { adminKey } or { email, password } */
export const staffLogin = (body) => request('/auth/login', { method: 'POST', body });
export const adminMe = (auth, opts) => request('/admin/me', { ...opts, headers: adminHeaders(auth) });

export const adminListInquiries = (key, params, opts) =>
  request(`/admin/inquiries${toQuery(params)}`, { ...opts, headers: adminHeaders(key) });

export const adminUpdateInquiry = (key, id, status) =>
  request(`/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { status },
    headers: adminHeaders(key),
  });

export const adminDeleteInquiry = (key, id) =>
  request(`/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: adminHeaders(key),
  });

/* ------------------------------- Articles ------------------------------- */

export const getArticles = (params, opts) => request(`/articles${toQuery(params)}`, opts);
export const getArticle = (slug, opts) => request(`/articles/${encodeURIComponent(slug)}`, opts);

/* ---------------------- Generic admin content helpers --------------------- */
// resource = 'programs' | 'articles' | 'announcements'

export const adminVerify = (key) => request('/admin/verify', { headers: adminHeaders(key) });

export const adminList = (key, resource, opts) =>
  request(`/admin/${resource}`, { ...opts, headers: adminHeaders(key) });

export const adminCreate = (key, resource, data) =>
  request(`/admin/${resource}`, { method: 'POST', body: data, headers: adminHeaders(key) });

export const adminUpdate = (key, resource, id, data) =>
  request(`/admin/${resource}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: data,
    headers: adminHeaders(key),
  });

export const adminDelete = (key, resource, id) =>
  request(`/admin/${resource}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: adminHeaders(key),
  });

export const adminGetAcademy = (key, opts) => request('/admin/academy', { ...opts, headers: adminHeaders(key) });
export const adminSaveAcademy = (key, data) =>
  request('/admin/academy', { method: 'PATCH', body: data, headers: adminHeaders(key) });

/* ------------------------------ Teachers etc. ------------------------------ */

export const getTeachers = (opts) => request('/teachers', opts);
export const getAchievements = (params, opts) => request(`/achievements${toQuery(params)}`, opts);

/* -------------------------------- Messages -------------------------------- */

export const adminListMessages = (auth, params, opts) =>
  request(`/admin/messages${toQuery(params)}`, { ...opts, headers: adminHeaders(auth) });

/** Returns { data, inquiryStatus }. Throws ApiError (status 502) if the email failed — it is still logged. */
export const adminSendMessage = (auth, data) =>
  request('/admin/messages', { method: 'POST', body: data, headers: adminHeaders(auth) });

export const adminDeleteMessage = (auth, id) =>
  request(`/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE', headers: adminHeaders(auth) });

/* --------------------------- Picture uploads --------------------------- */

/**
 * Uploads one picture from the computer.
 * @returns {Promise<{data: {id, url, width, height, size}}>}  url looks like /api/media/<id>
 */
export async function adminUploadMedia(auth, file) {
  const form = new FormData();
  form.append('file', file);
  let res;
  try {
    res = await fetch(`${BASE_URL}/api/admin/media`, { method: 'POST', headers: adminHeaders(auth), body: form });
  } catch {
    throw new ApiError('Cannot reach the server. Please check your connection and try again.', 0);
  }
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(payload.error || `Upload failed (${res.status})`, res.status, payload.details);
  return payload;
}

export const adminListMedia = (auth, opts) => request('/admin/media', { ...opts, headers: adminHeaders(auth) });
export const adminDeleteMedia = (auth, id) =>
  request(`/admin/media/${encodeURIComponent(id)}`, { method: 'DELETE', headers: adminHeaders(auth) });
