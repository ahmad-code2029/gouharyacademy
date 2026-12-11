import { useEffect, useState } from 'react';
import { useAdmin } from './AdminLayout.jsx';
import { Spinner } from '../StatusState.jsx';
import { CloseIcon, MailIcon, PhoneIcon } from '../Icons.jsx';
import { adminSendMessage } from '../../services/api.js';

/**
 * "Message student" pop-up.
 *   Email    → sent by the server (SMTP) and saved in the message history
 *   WhatsApp → opens WhatsApp with the text ready to send, and saves it in the history
 *
 * Props:
 *   initial  { recipientName, recipientEmail, recipientPhone, subject, body, inquiryId }
 *   onClose()
 *   onSent({ data, inquiryStatus })
 */

const TEMPLATES = [
  {
    label: 'Reply to inquiry',
    subject: 'Your inquiry at Gouhary Academy',
    body: 'Dear {name},\n\nThank you for contacting Gouhary Academy. We would be happy to help you.\n\n[Write the details here]\n\nBest regards,\n{sender}\nGouhary Academy',
  },
  {
    label: 'Class schedule',
    subject: 'Your class schedule',
    body: 'Dear {name},\n\nHere is your class schedule:\n\nDays: \nTime: \nStart date: \n\nPlease arrive 10 minutes early for your first class.\n\nBest regards,\n{sender}\nGouhary Academy',
  },
  {
    label: 'Enrollment confirmed',
    subject: 'Welcome to Gouhary Academy!',
    body: 'Dear {name},\n\nWe are happy to confirm your enrollment. Welcome to Gouhary Academy!\n\n[Course, schedule and payment details]\n\nBest regards,\n{sender}\nGouhary Academy',
  },
];

/** Builds a wa.me link: digits only, "00" prefix → international format. */
export function whatsappLink(phone, text = '') {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export default function MessageComposer({ initial = {}, onClose, onSent }) {
  const { auth, staff, notify, logout } = useAdmin();
  const [values, setValues] = useState({
    recipientName: initial.recipientName || '',
    recipientEmail: initial.recipientEmail || '',
    recipientPhone: initial.recipientPhone || '',
    subject: initial.subject || '',
    body: initial.body || '',
    inquiryId: initial.inquiryId || '',
  });
  const [channel, setChannel] = useState(initial.recipientEmail || !initial.recipientPhone ? 'EMAIL' : 'WHATSAPP');
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !sending && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose, sending]);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const applyTemplate = (i) => {
    const t = TEMPLATES[i];
    if (!t) return;
    const firstName = values.recipientName.trim().split(/\s+/)[0] || 'student';
    const fill = (s) => s.replaceAll('{name}', firstName).replaceAll('{sender}', staff?.name || 'Gouhary Academy');
    setValues((v) => ({ ...v, subject: fill(t.subject), body: fill(t.body) }));
  };

  const waUrl = whatsappLink(values.recipientPhone, values.body);

  const send = async (e) => {
    e.preventDefault();
    setErrors({});
    setFailure('');

    // Open WhatsApp first (must happen right after the click, or browsers block the new tab)
    if (channel === 'WHATSAPP') {
      if (!waUrl) return setErrors({ recipientPhone: 'Please enter a phone number with country code, e.g. +20 100 123 4567' });
      if (!values.body.trim()) return setErrors({ body: 'Please write a message.' });
      window.open(waUrl, '_blank', 'noopener');
    }

    setSending(true);
    try {
      const res = await adminSendMessage(auth, { ...values, channel });
      notify(channel === 'EMAIL' ? `Email sent to ${values.recipientName}` : 'WhatsApp opened — press Send there. Saved in history.');
      onSent?.(res);
      onClose();
    } catch (err) {
      if (err.status === 401) return logout();
      if (err.details) setErrors(err.details);
      // 502 = the email failed but was logged in the history
      setFailure(err.message);
      if (err.status === 502) onSent?.({ failed: true });
    } finally {
      setSending(false);
    }
  };

  const err = (k) => errors[k] && <p className="mt-1.5 text-sm font-medium text-red-600">{errors[k]}</p>;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-950/50 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && !sending && onClose()}>
      <form onSubmit={send} noValidate role="dialog" aria-modal="true" aria-labelledby="composer-title" className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-ink-100 bg-white px-5 py-4 sm:px-7">
          <h2 id="composer-title" className="text-xl font-semibold">Message {values.recipientName || 'student'}</h2>
          <button type="button" onClick={onClose} disabled={sending} className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink-50" aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Channel */}
          <div role="radiogroup" aria-label="Send by" className="grid grid-cols-2 gap-2">
            {[
              { v: 'EMAIL', label: 'Email', Icon: MailIcon, note: 'Sent from the website' },
              { v: 'WHATSAPP', label: 'WhatsApp', Icon: PhoneIcon, note: 'Opens WhatsApp' },
            ].map(({ v, label, Icon, note }) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={channel === v}
                onClick={() => setChannel(v)}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${channel === v ? 'border-ink-900 bg-white' : 'border-ink-100 bg-white/60 hover:border-ink-200'}`}
              >
                <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${v === 'WHATSAPP' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>
                  <Icon width={18} height={18} />
                </span>
                <span>
                  <span className="block text-sm font-bold text-ink-900">{label}</span>
                  <span className="block text-xs text-ink-500">{note}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="m-name">Student name</label>
              <input id="m-name" className="input" value={values.recipientName} onChange={set('recipientName')} aria-invalid={Boolean(errors.recipientName)} />
              {err('recipientName')}
            </div>
            <div>
              <label className="label" htmlFor="m-email">Email {channel === 'EMAIL' && <span className="text-red-600">*</span>}</label>
              <input id="m-email" type="email" className="input" value={values.recipientEmail} onChange={set('recipientEmail')} aria-invalid={Boolean(errors.recipientEmail)} />
              {err('recipientEmail')}
            </div>
            <div>
              <label className="label" htmlFor="m-phone">Phone / WhatsApp {channel === 'WHATSAPP' && <span className="text-red-600">*</span>}</label>
              <input id="m-phone" type="tel" className="input" placeholder="+20 100 123 4567" value={values.recipientPhone} onChange={set('recipientPhone')} aria-invalid={Boolean(errors.recipientPhone)} />
              {err('recipientPhone')}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wider text-ink-500 uppercase">Templates:</span>
            {TEMPLATES.map((t, i) => (
              <button key={t.label} type="button" onClick={() => applyTemplate(i)} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 ring-1 ring-ink-200 hover:ring-ink-300">
                {t.label}
              </button>
            ))}
          </div>

          {channel === 'EMAIL' && (
            <div>
              <label className="label" htmlFor="m-subject">Subject <span className="text-red-600">*</span></label>
              <input id="m-subject" className="input" value={values.subject} onChange={set('subject')} aria-invalid={Boolean(errors.subject)} />
              {err('subject')}
            </div>
          )}
          <div>
            <label className="label" htmlFor="m-body">Message <span className="text-red-600">*</span></label>
            <textarea id="m-body" rows={8} className="input min-h-40 resize-y" value={values.body} onChange={set('body')} aria-invalid={Boolean(errors.body)} />
            {err('body')}
          </div>

          {failure && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <p className="font-semibold">{failure}</p>
              {channel === 'EMAIL' && waUrl && (
                <p className="mt-1">
                  You can still reach the student on{' '}
                  <button type="button" className="font-semibold underline" onClick={() => setChannel('WHATSAPP')}>WhatsApp</button>.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-ink-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-xs text-ink-500">Sent as <span className="font-semibold text-ink-700">{staff?.name}</span> · saved in Messages history</p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} disabled={sending} className="btn-ghost flex-1 sm:flex-none">Cancel</button>
            <button type="submit" disabled={sending} className={`flex-1 px-6 sm:flex-none ${channel === 'WHATSAPP' ? 'btn bg-emerald-600 text-white hover:bg-emerald-700' : 'btn-primary'}`}>
              {sending ? (<><Spinner className="h-4 w-4" /> Sending…</>) : channel === 'WHATSAPP' ? 'Open in WhatsApp' : 'Send email'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
