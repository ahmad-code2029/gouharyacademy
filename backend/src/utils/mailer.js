import nodemailer from 'nodemailer';

/**
 * Email sending via SMTP (Gmail, Brevo, Resend, your hosting provider…).
 * Configure in backend/.env:
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_EMAIL  (SMTP_SECURE optional)
 */
let transporter = null;

export function isEmailConfigured() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);
}

function getTransporter() {
  if (transporter) return transporter;
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure, // true for 465, false for 587 (STARTTLS)
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 15_000,
  });
  return transporter;
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Simple branded HTML version of a plain-text message. */
function toHtml(text, academyName) {
  const paragraphs = String(text)
    .split(/\n\s*\n/)
    .map((p) => `<p style="margin:0 0 14px">${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('');
  return `<!doctype html><html><body style="margin:0;background:#f3f6fa;font-family:Arial,Helvetica,sans-serif;color:#12133f">
  <div style="max-width:600px;margin:0 auto;padding:24px">
    <div style="background:#2a2d9c;color:#ffffff;border-bottom:4px solid #0a9a44;padding:16px 24px;border-radius:12px 12px 0 0;font-weight:bold;font-size:18px">${escapeHtml(academyName)}</div>
    <div style="background:#ffffff;padding:24px;border-radius:0 0 12px 12px;font-size:15px;line-height:1.6">${paragraphs}</div>
  </div></body></html>`;
}

/**
 * Sends one email. Throws if sending fails.
 * @returns {Promise<{messageId: string}>}
 */
export async function sendEmail({ to, toName, subject, text, academyName = 'Gouhary Academy' }) {
  const from = process.env.FROM_EMAIL || process.env.SMTP_USER;
  const safeName = String(toName || '').replace(/["<>\r\n]/g, '').trim();
  const info = await getTransporter().sendMail({
    from,
    to: safeName ? `"${safeName}" <${to}>` : to,
    subject: String(subject).replace(/[\r\n]+/g, ' '),
    text,
    html: toHtml(text, academyName),
  });
  return { messageId: info.messageId };
}
