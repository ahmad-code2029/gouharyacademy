import { useCallback, useEffect, useState } from 'react';
import { useAdmin } from '../components/admin/AdminLayout.jsx';
import MessageComposer, { whatsappLink } from '../components/admin/MessageComposer.jsx';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/StatusState.jsx';
import { MailIcon, PhoneIcon, RefreshIcon, SearchIcon, TrashIcon } from '../components/Icons.jsx';
import {
  adminDeleteInquiry,
  adminListInquiries,
  adminUpdateInquiry,
} from '../services/api.js';

const STATUSES = ['NEW', 'CONTACTED', 'ENROLLED', 'ARCHIVED'];
const FILTERS = ['ALL', ...STATUSES];

const STATUS_STYLE = {
  NEW: 'bg-sky-50 text-sky-800 ring-sky-200',
  CONTACTED: 'bg-amber-50 text-amber-800 ring-amber-200',
  ENROLLED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  ARCHIVED: 'bg-ink-50 text-ink-500 ring-ink-200',
};

const dateFmt = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/* -------------------------------- Dashboard ------------------------------- */

/**
 * /admin — student inquiries (login + header live in components/admin/AdminLayout.jsx)
 */
export default function AdminInquiries() {
  const { adminKey, logout: onLogout, notify } = useAdmin();
  const [composer, setComposer] = useState(null); // inquiry being messaged

  const messageFor = (inq) => ({
    recipientName: inq.fullName,
    recipientEmail: inq.email,
    recipientPhone: inq.phone || '',
    subject: `Re: Your inquiry${inq.program?.title || inq.programInterest ? ` about ${inq.program?.title || inq.programInterest}` : ''} — Gouhary Academy`,
    inquiryId: inq.id,
  });
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [state, setState] = useState({ loading: true, error: null, data: [], counts: {}, total: 0 });
  const [busyId, setBusyId] = useState(null);
  const setToast = ({ type, text }) => notify(text, type);

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (signal) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await adminListInquiries(adminKey, { status: filter, q, pageSize: 200 }, { signal });
        setState({ loading: false, error: null, data: res.data, counts: res.counts, total: res.meta.total });
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 401) return onLogout();
        setState((s) => ({ ...s, loading: false, error: err }));
      }
    },
    [adminKey, filter, q, onLogout],
  );

  useEffect(() => {
    const c = new AbortController();
    load(c.signal);
    return () => c.abort();
  }, [load]);

  const changeStatus = async (inq, status) => {
    if (status === inq.status) return;
    const prev = state.data;
    setBusyId(inq.id);
    // Optimistic update
    setState((s) => ({
      ...s,
      data: s.data.map((d) => (d.id === inq.id ? { ...d, status } : d)),
      counts: { ...s.counts, [inq.status]: (s.counts[inq.status] || 1) - 1, [status]: (s.counts[status] || 0) + 1 },
    }));
    try {
      await adminUpdateInquiry(adminKey, inq.id, status);
      setToast({ type: 'ok', text: `${inq.fullName} → ${status.toLowerCase()}` });
      // If a filter is active the row may no longer belong in this view
      if (filter !== 'ALL' && filter !== status) {
        setState((s) => ({ ...s, data: s.data.filter((d) => d.id !== inq.id), total: s.total - 1 }));
      }
    } catch (err) {
      if (err.status === 401) return onLogout();
      setState((s) => ({ ...s, data: prev }));
      setToast({ type: 'error', text: err.message });
      load();
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (inq) => {
    if (!window.confirm(`Delete the inquiry from "${inq.fullName}"? This cannot be undone.`)) return;
    setBusyId(inq.id);
    try {
      await adminDeleteInquiry(adminKey, inq.id);
      setState((s) => ({
        ...s,
        data: s.data.filter((d) => d.id !== inq.id),
        total: s.total - 1,
        counts: { ...s.counts, ALL: (s.counts.ALL || 1) - 1, [inq.status]: (s.counts[inq.status] || 1) - 1 },
      }));
      setToast({ type: 'ok', text: 'Inquiry deleted' });
    } catch (err) {
      if (err.status === 401) return onLogout();
      setToast({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div>
        <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-display font-semibold">Inquiries</h1>
            <p className="text-sm text-ink-500">
              {state.counts.NEW ?? 0} new · {state.counts.ALL ?? 0} total — newest first
            </p>
          </div>
          <button type="button" onClick={() => load()} className="btn-ghost self-start px-4 py-2 sm:self-auto" disabled={state.loading}>
            <RefreshIcon width={16} height={16} className={state.loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {/* Filters + search */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
                  filter === f ? 'bg-ink-900 text-white ring-ink-900' : 'bg-white text-ink-700 ring-ink-200 hover:ring-ink-300'
                }`}
              >
                {f.charAt(0) + f.slice(1).toLowerCase()}
                <span className={`rounded-full px-1.5 text-xs ${filter === f ? 'bg-white/20' : 'bg-ink-50 text-ink-500'}`}>
                  {state.counts[f] ?? 0}
                </span>
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:max-w-xs">
            <span className="sr-only">Search by name or email</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-300" />
            <input
              type="search"
              className="input pl-11"
              placeholder="Search name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        {state.loading && state.data.length === 0 && <LoadingBlock label="Loading inquiries…" />}
        {state.error && <ErrorBlock error={state.error} onRetry={() => load()} />}
        {!state.loading && !state.error && state.data.length === 0 && (
          <EmptyBlock title="No inquiries found">
            {q || filter !== 'ALL' ? 'Try another filter or search term.' : 'New submissions from the Contact page will appear here.'}
          </EmptyBlock>
        )}

        {state.data.length > 0 && (
          <>
            {/* Desktop / tablet table */}
            <div className="card hidden overflow-hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead className="bg-ink-50 text-xs font-bold tracking-wider text-ink-500 uppercase">
                    <tr>
                      <th scope="col" className="px-5 py-3">Student</th>
                      <th scope="col" className="px-5 py-3">Program</th>
                      <th scope="col" className="px-5 py-3">Message</th>
                      <th scope="col" className="px-5 py-3">Received</th>
                      <th scope="col" className="px-5 py-3">Status</th>
                      <th scope="col" className="px-5 py-3 text-right"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100">
                    {state.data.map((inq) => (
                      <tr key={inq.id} className={`align-top ${busyId === inq.id ? 'opacity-60' : ''}`}>
                        <td className="min-w-56 px-5 py-4">
                          <p className="font-semibold text-ink-900">{inq.fullName}</p>
                          <a href={`mailto:${inq.email}`} className="block [overflow-wrap:anywhere] text-ink-500 hover:text-ink-900">{inq.email}</a>
                          {inq.phone && <a href={`tel:${inq.phone}`} className="block text-ink-500 hover:text-ink-900">{inq.phone}</a>}
                          {inq._count?.messages > 0 && (
                            <span className="mt-1 inline-block rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
                              {inq._count.messages} message{inq._count.messages > 1 ? 's' : ''} sent
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-ink-700">{inq.program?.title || inq.programInterest || <span className="text-ink-300">—</span>}</td>
                        <td className="max-w-xs px-5 py-4 text-ink-500">
                          <p className="line-clamp-3" title={inq.message || ''}>{inq.message || <span className="text-ink-300">—</span>}</p>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-ink-500">{dateFmt.format(new Date(inq.createdAt))}</td>
                        <td className="px-5 py-4">
                          <StatusSelect inq={inq} disabled={busyId === inq.id} onChange={changeStatus} className="min-w-[9.5rem]" />
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button type="button" onClick={() => setComposer(messageFor(inq))} className="btn-dark mr-1 px-3 py-1.5 text-xs">
                            <MailIcon width={14} height={14} /> Message
                          </button>
                          {whatsappLink(inq.phone) && (
                            <a
                              href={whatsappLink(inq.phone)}
                              target="_blank"
                              rel="noreferrer"
                              className="mr-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-emerald-600 hover:bg-emerald-50"
                              aria-label={`Open WhatsApp chat with ${inq.fullName}`}
                              title="Open in WhatsApp"
                            >
                              <PhoneIcon width={18} height={18} />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => remove(inq)}
                            disabled={busyId === inq.id}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-300 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete inquiry from ${inq.fullName}`}
                          >
                            <TrashIcon width={18} height={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile stacked cards */}
            <ul className="space-y-3 md:hidden">
              {state.data.map((inq) => (
                <li key={inq.id} className={`card p-4 ${busyId === inq.id ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink-900">{inq.fullName}</p>
                      <p className="text-xs text-ink-500">{dateFmt.format(new Date(inq.createdAt))}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${STATUS_STYLE[inq.status]}`}>
                      {inq.status}
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-sm">
                    <a href={`mailto:${inq.email}`} className="flex min-w-0 items-center gap-2 text-ink-700">
                      <MailIcon width={16} height={16} className="shrink-0 text-ink-300" />
                      <span className="break-all">{inq.email}</span>
                    </a>
                    {inq.phone && (
                      <a href={`tel:${inq.phone}`} className="flex items-center gap-2 text-ink-700">
                        <PhoneIcon width={16} height={16} className="shrink-0 text-ink-300" /> {inq.phone}
                      </a>
                    )}
                  </div>
                  {(inq.program?.title || inq.programInterest) && (
                    <p className="mt-3 text-sm">
                      <span className="font-semibold text-ink-800">Program:</span>{' '}
                      <span className="text-ink-700">{inq.program?.title || inq.programInterest}</span>
                    </p>
                  )}
                  {inq.message && <p className="mt-2 rounded-xl bg-ink-50 p-3 text-sm text-ink-700">{inq.message}</p>}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setComposer(messageFor(inq))} className="btn-dark py-2.5">
                      <MailIcon width={16} height={16} /> Message
                    </button>
                    {whatsappLink(inq.phone) ? (
                      <a href={whatsappLink(inq.phone)} target="_blank" rel="noreferrer" className="btn bg-emerald-600 py-2.5 text-white hover:bg-emerald-700">
                        <PhoneIcon width={16} height={16} /> WhatsApp
                      </a>
                    ) : (
                      <span className="flex items-center justify-center rounded-full border border-dashed border-ink-200 text-xs text-ink-300">No phone</span>
                    )}
                  </div>
                  {inq._count?.messages > 0 && (
                    <p className="mt-2 text-xs font-semibold text-sky-700">{inq._count.messages} message{inq._count.messages > 1 ? 's' : ''} sent</p>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    <StatusSelect inq={inq} disabled={busyId === inq.id} onChange={changeStatus} className="flex-1" />
                    <button
                      type="button"
                      onClick={() => remove(inq)}
                      disabled={busyId === inq.id}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink-200 text-ink-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete inquiry from ${inq.fullName}`}
                    >
                      <TrashIcon width={18} height={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {composer && (
        <MessageComposer
          initial={composer}
          onClose={() => setComposer(null)}
          onSent={() => load()}
        />
      )}
    </>
  );
}

function StatusSelect({ inq, onChange, disabled, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="sr-only">Status for {inq.fullName}</span>
      <select
        value={inq.status}
        disabled={disabled}
        onChange={(e) => onChange(inq, e.target.value)}
        className={`w-full cursor-pointer rounded-xl border-0 py-2 pr-8 pl-3 text-xs font-bold ring-1 focus:ring-2 focus:ring-gold-500 focus:outline-none ${STATUS_STYLE[inq.status]}`}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </label>
  );
}
