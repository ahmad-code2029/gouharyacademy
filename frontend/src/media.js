import { useCallback, useEffect, useState } from 'react';
import { useAdmin } from '../../components/admin/AdminLayout.jsx';
import MessageComposer from '../../components/admin/MessageComposer.jsx';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../../components/StatusState.jsx';
import { MailIcon, PhoneIcon, SearchIcon, TrashIcon } from '../../components/Icons.jsx';
import { adminDeleteMessage, adminListMessages } from '../../services/api.js';

const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const FILTERS = [
  { v: '', label: 'All' },
  { v: 'EMAIL', label: 'Email' },
  { v: 'WHATSAPP', label: 'WhatsApp' },
];

/** /admin/messages — compose new messages and see everything sent to students */
export default function AdminMessages() {
  const { auth, logout, notify } = useAdmin();
  const [channel, setChannel] = useState('');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [state, setState] = useState({ loading: true, error: null, items: [], emailConfigured: true });
  const [composer, setComposer] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (signal) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await adminListMessages(auth, { channel, q }, { signal });
        setState({ loading: false, error: null, items: res.data, emailConfigured: res.meta?.emailConfigured ?? true });
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 401) return logout();
        setState((s) => ({ ...s, loading: false, error: err }));
      }
    },
    [auth, channel, q, logout],
  );

  useEffect(() => {
    const c = new AbortController();
    load(c.signal);
    return () => c.abort();
  }, [load]);

  const remove = async (m) => {
    if (!window.confirm('Delete this message from the history? (It does not unsend it.)')) return;
    try {
      await adminDeleteMessage(auth, m.id);
      setState((s) => ({ ...s, items: s.items.filter((x) => x.id !== m.id) }));
      notify('Removed from history');
    } catch (err) {
      if (err.status === 401) return logout();
      notify(err.message, 'error');
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-display font-semibold">Messages</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-500">Email or WhatsApp students, and see every message the team has sent.</p>
        </div>
        <button type="button" onClick={() => setComposer({})} className="btn-primary self-start px-6 py-3 sm:self-auto">
          + New message
        </button>
      </div>

      {!state.emailConfigured && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-semibold">Email sending is not set up yet.</p>
          <p className="mt-0.5">Add the SMTP settings to <code className="rounded bg-white px-1">backend/.env</code> and restart the backend. WhatsApp messages work already.</p>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2" role="tablist" aria-label="Filter by channel">
          {FILTERS.map((f) => (
            <button
              key={f.v}
              type="button"
              role="tab"
              aria-selected={channel === f.v}
              onClick={() => setChannel(f.v)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${channel === f.v ? 'bg-ink-900 text-white ring-ink-900' : 'bg-white text-ink-700 ring-ink-200 hover:ring-ink-300'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search messages</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-300" />
          <input type="search" className="input pl-11" placeholder="Search name, email, subject…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>

      {state.loading && state.items.length === 0 && <LoadingBlock label="Loading messages…" />}
      {state.error && <ErrorBlock error={state.error} onRetry={() => load()} />}
      {!state.loading && !state.error && state.items.length === 0 && (
        <EmptyBlock title="No messages yet">Use “New message”, or the “Message” button on any inquiry.</EmptyBlock>
      )}

      <ul className="space-y-3">
        {state.items.map((m) => {
          const isWa = m.channel === 'WHATSAPP';
          const expanded = open === m.id;
          return (
            <li key={m.id} className="card p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isWa ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`} title={isWa ? 'WhatsApp' : 'Email'}>
                  {isWa ? <PhoneIcon width={18} height={18} /> : <MailIcon width={18} height={18} />}
                </span>
                <button type="button" onClick={() => setOpen(expanded ? null : m.id)} className="min-w-0 flex-1 text-left" aria-expanded={expanded}>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="font-semibold text-ink-900">{m.recipientName}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${m.status === 'SENT' ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'}`}>
                      {m.status === 'SENT' ? (isWa ? 'Opened in WhatsApp' : 'Sent') : 'Failed'}
                    </span>
                    {m.inquiry && <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-semibold text-ink-500 ring-1 ring-ink-200">Inquiry reply</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-ink-500 [overflow-wrap:anywhere]">{isWa ? m.recipientPhone : m.recipientEmail}</p>
                  {!isWa && <p className="mt-1 text-sm font-semibold text-ink-800">{m.subject}</p>}
                  <p className={`mt-1 text-sm whitespace-pre-line text-ink-700 ${expanded ? '' : 'line-clamp-2'}`}>{m.body}</p>
                  {m.status === 'FAILED' && m.errorMessage && <p className="mt-2 text-xs font-medium text-red-600">{m.errorMessage}</p>}
                  <p className="mt-2 text-xs text-ink-500">
                    {fmt.format(new Date(m.createdAt))} · by <span className="font-semibold">{m.sentByName}</span>
                  </p>
                </button>
                <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    className="btn-ghost px-3 py-1.5 text-xs"
                    onClick={() =>
                      setComposer({
                        recipientName: m.recipientName,
                        recipientEmail: m.recipientEmail,
                        recipientPhone: m.recipientPhone,
                        subject: m.status === 'FAILED' || !m.subject || isWa ? m.subject : m.subject.startsWith('Re:') ? m.subject : `Re: ${m.subject}`,
                        body: m.status === 'FAILED' ? m.body : '',
                        inquiryId: m.inquiry?.id,
                      })
                    }
                  >
                    {m.status === 'FAILED' ? 'Retry' : 'Follow up'}
                  </button>
                  <button type="button" onClick={() => remove(m)} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-300 hover:bg-red-50 hover:text-red-600" aria-label="Delete from history">
                    <TrashIcon width={16} height={16} />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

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

