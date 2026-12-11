const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s-]{6,20}$/;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * Validates and normalises a public inquiry payload.
 * Returns { data, errors } — `errors` is an object keyed by field name.
 */
export function validateInquiry(body = {}) {
  const errors = {};

  const fullName = clean(body.fullName);
  const email = clean(body.email).toLowerCase();
  const phone = clean(body.phone);
  const programId = clean(body.programId);
  const message = clean(body.message);

  if (fullName.length < 2) errors.fullName = 'Please enter your full name.';
  else if (fullName.length > 120) errors.fullName = 'Name is too long (max 120 characters).';

  if (!email) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(email) || email.length > 160) errors.email = 'Please enter a valid email address.';

  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Please enter a valid phone number.';

  if (message.length > 2000) errors.message = 'Message is too long (max 2000 characters).';

  return {
    errors,
    data: {
      fullName,
      email,
      phone: phone || null,
      programId: programId || null,
      message: message || null,
    },
  };
}

export const INQUIRY_STATUSES = ['NEW', 'CONTACTED', 'ENROLLED', 'ARCHIVED'];
