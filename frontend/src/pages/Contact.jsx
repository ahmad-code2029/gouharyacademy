import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { createInquiry, getPrograms } from '../services/api.js';
import ContentMarker from '../components/ContentMarker.jsx';
import { Spinner } from '../components/StatusState.jsx';
import { CheckIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon } from '../components/Icons.jsx';

const EMPTY = { fullName: '', email: '', phone: '', programId: '', message: '', website: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s-]{6,20}$/;

function validate(v) {
  const e = {};
  if (v.fullName.trim().length < 2) e.fullName = 'Please enter your full name.';
  if (!v.email.trim()) e.email = 'Email is required.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.';
  if (v.message.length > 2000) e.message = 'Message is too long (max 2000 characters).';
  return e;
}

export default function Contact() {
  useDocumentTitle('Contact & Enroll');
  const { academy } = useAcademy();
  const [params] = useSearchParams();
  const programsReq = useApi((opts) => getPrograms({}, opts), []);
  const programs = useMemo(() => programsReq.data?.data ?? [], [programsReq.data]);

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [serverMessage, setServerMessage] = useState('');

  // Pre-select a program from ?program=<slug>
  useEffect(() => {
    const slug = params.get('program');
    if (!slug || !programs.length) return;
    const match = programs.find((p) => p.slug === slug);
    if (match) setValues((v) => (v.programId ? v : { ...v, programId: match.id }));
  }, [params, programs]);

  const onChange = (e) => {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name]) setErrors(validate(next));
  };
  const onBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validate(values));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validate(values);
    setErrors(v);
    setTouched({ fullName: true, email: true, phone: true, message: true });
    if (Object.keys(v).length) {
      document.querySelector(`[name="${Object.keys(v)[0]}"]`)?.focus();
      return;
    }
    setStatus('submitting');
    setServerMessage('');
    try {
      const res = await createInquiry(values);
      setStatus('success');
      setServerMessage(res.message);
      setValues(EMPTY);
      setTouched({});
    } catch (err) {
      setStatus('error');
      setServerMessage(err.message);
      if (err.details) setErrors(err.details);
    }
  };

  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange,
    onBlur,
    'aria-invalid': Boolean(errors[name] && touched[name]),
    'aria-describedby': errors[name] && touched[name] ? `${name}-error` : undefined,
  });
  const FieldError = ({ name }) =>
    errors[name] && touched[name] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-red-600">{errors[name]}</p>
    ) : null;

  return (
    <>
      <section className="border-b border-ink-100 bg-white">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow mb-2">Contact &amp; enroll</p>
          <h1 className="text-display font-semibold">Let&apos;s find your program</h1>
          <p className="mt-3 max-w-2xl text-lead text-ink-500">
            Fill in the form and our team will get back to you with schedules, fees and next steps.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-12 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        {/* ------------------------------ FORM ------------------------------ */}
        <div className="card p-5 sm:p-8">
          {status === 'success' ? (
            <div className="py-10 text-center" role="status">
              <span className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckIcon width={28} height={28} />
              </span>
              <h2 className="text-2xl font-semibold">Inquiry sent!</h2>
              <p className="mx-auto mt-2 max-w-md text-ink-500">{serverMessage}</p>
              <button type="button" className="btn-ghost mt-6" onClick={() => setStatus('idle')}>
                Send another inquiry
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="space-y-5">
              {status === 'error' && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {serverMessage || 'Something went wrong. Please try again.'}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="fullName">Full name <span className="text-red-600">*</span></label>
                  <input className="input" autoComplete="name" placeholder="e.g. Sara Ahmed" {...fieldProps('fullName')} />
                  <FieldError name="fullName" />
                </div>
                <div>
                  <label className="label" htmlFor="email">Email <span className="text-red-600">*</span></label>
                  <input className="input" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" {...fieldProps('email')} />
                  <FieldError name="email" />
                </div>
                <div>
                  <label className="label" htmlFor="phone">Phone / WhatsApp</label>
                  <input className="input" type="tel" autoComplete="tel" inputMode="tel" placeholder="+00 000 000 0000" {...fieldProps('phone')} />
                  <FieldError name="phone" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="programId">Program of interest</label>
                  <select className="input" {...fieldProps('programId')} disabled={programsReq.loading}>
                    <option value="">{programsReq.loading ? 'Loading programs…' : 'Not sure yet — help me choose'}</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id} disabled={p.status === 'FULL'}>
                        {p.title} · {p.level}{p.status === 'FULL' ? ' (full)' : ''}
                      </option>
                    ))}
                  </select>
                  <FieldError name="programId" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="message">Message</label>
                  <textarea
                    className="input min-h-32 resize-y"
                    rows={5}
                    placeholder="Tell us about your goals, current level or preferred times…"
                    {...fieldProps('message')}
                  />
                  <div className="mt-1 flex justify-between">
                    <FieldError name="message" />
                    <span className="ml-auto text-xs text-ink-300">{values.message.length}/2000</span>
                  </div>
                </div>

                {/* Honeypot — hidden from humans */}
                <div className="hidden" aria-hidden>
                  <label htmlFor="website">Website</label>
                  <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={onChange} />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-ink-500">We only use your details to reply to this inquiry.</p>
                <button type="submit" className="btn-primary px-7 py-3 text-base" disabled={status === 'submitting'}>
                  {status === 'submitting' ? (<><Spinner className="h-4 w-4" /> Sending…</>) : 'Send inquiry'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* --------------------------- CONTACT INFO --------------------------- */}
        <aside className="space-y-4">
          <div className="card bg-ink-900 p-6 text-white sm:p-8">
            <h2 className="text-2xl font-semibold">Visit or call us</h2>
            <ul className="mt-6 space-y-5 text-sm">
              {academy?.phone && (
                <li className="flex gap-3">
                  <PhoneIcon className="mt-0.5 shrink-0 text-gold-400" />
                  <div>
                    <p className="font-semibold text-gold-200">Phone</p>
                    <a href={`tel:${academy.phone.replace(/[^\d+]/g, '')}`} className="text-ink-100 hover:text-white">{academy.phone}</a>
                  </div>
                </li>
              )}
              {academy?.whatsapp && (
                <li className="flex gap-3">
                  <PhoneIcon className="mt-0.5 shrink-0 text-gold-400" />
                  <div>
                    <p className="font-semibold text-gold-200">WhatsApp</p>
                    <a
                      href={`https://wa.me/${academy.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-ink-100 hover:text-white"
                    >
                      {academy.whatsapp}
                    </a>
                  </div>
                </li>
              )}
              {academy?.email && (
                <li className="flex gap-3">
                  <MailIcon className="mt-0.5 shrink-0 text-gold-400" />
                  <div className="min-w-0">
                    <p className="font-semibold text-gold-200">Email</p>
                    <a href={`mailto:${academy.email}`} className="break-all text-ink-100 hover:text-white">{academy.email}</a>
                  </div>
                </li>
              )}
              {academy?.address && (
                <li className="flex gap-3">
                  <PinIcon className="mt-0.5 shrink-0 text-gold-400" />
                  <div>
                    <p className="font-semibold text-gold-200">Address</p>
                    {academy.mapUrl ? (
                      <a href={academy.mapUrl} target="_blank" rel="noreferrer" className="text-ink-100 underline underline-offset-4 hover:text-white">
                        {academy.address}
                      </a>
                    ) : (
                      <p className="text-ink-100">{academy.address}</p>
                    )}
                  </div>
                </li>
              )}
              {academy?.officeHours && (
                <li className="flex gap-3">
                  <ClockIcon className="mt-0.5 shrink-0 text-gold-400" />
                  <div>
                    <p className="font-semibold text-gold-200">Opening hours</p>
                    <p className="text-ink-100">{academy.officeHours}</p>
                  </div>
                </li>
              )}
            </ul>
          </div>
          <ContentMarker>Phone, WhatsApp, address &amp; hours from Facebook</ContentMarker>
        </aside>
      </section>
    </>
  );
}
