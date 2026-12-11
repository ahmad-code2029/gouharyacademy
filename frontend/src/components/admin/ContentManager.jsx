import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAdmin } from './AdminLayout.jsx';
import DynamicForm, { toFormValues } from './FormFields.jsx';
import { EmptyBlock, ErrorBlock, LoadingBlock, Spinner } from '../StatusState.jsx';
import { CloseIcon, SearchIcon, TrashIcon } from '../Icons.jsx';
import { adminCreate, adminDelete, adminList, adminUpdate } from '../../services/api.js';
import { mediaUrl } from '../../utils/media.js';

/**
 * Reusable "list + add/edit form" screen for one type of content.
 *
 * Props:
 *   resource     'programs' | 'articles' | 'announcements'   (API path)
 *   title        page heading, e.g. "Courses"
 *   intro        short helper text under the heading
 *   itemName     singular label, e.g. "course"
 *   fields       form field definitions (see FormFields.jsx)
 *   summary(item) → { title, subtitle, image, badges: [{ text, tone }] }
 *   viewUrl(item) → public URL or null
 */
const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  gold: 'bg-gold-100 text-gold-700 ring-gold-200',
  gray: 'bg-ink-50 text-ink-500 ring-ink-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
};

export default function ContentManager({ resource, title, intro, itemName, fields, summary, viewUrl, maxItems, editFields, thumbnails = true }) {
  const { adminKey, logout, notify } = useAdmin();
  const [state, setState] = useState({ loading: true, error: null, items: [] });
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // { id|null, values }
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async (signal) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await adminList(adminKey, resource, { signal });
        setState({ loading: false, error: null, items: res.data });
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 401) return logout();
        setState((s) => ({ ...s, loading: false, error: err }));
      }
    },
    [adminKey, resource, logout],
  );

  useEffect(() => {
    const c = new AbortController();
    load(c.signal);
    return () => c.abort();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.items;
    return state.items.filter((it) => JSON.stringify(summary(it)).toLowerCase().includes(q));
  }, [state.items, search, summary]);

  const limitReached = Boolean(maxItems) && state.items.length >= maxItems;
  // Some screens (e.g. Managers) show slightly different fields when editing
  const formFields = editing?.id && editFields ? editFields : fields;

  const openNew = () => {
    setErrors({});
    setEditing({ id: null, values: toFormValues(fields, {}) });
  };
  const openEdit = (item) => {
    setErrors({});
    setEditing({ id: item.id, values: toFormValues(editFields || fields, item) });
  };
  const close = () => !saving && setEditing(null);

  // Close the editor with Escape
  useEffect(() => {
    if (!editing) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, saving]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editing.id) {
        const res = await adminUpdate(adminKey, resource, editing.id, editing.values);
        setState((s) => ({ ...s, items: s.items.map((it) => (it.id === editing.id ? { ...it, ...res.data } : it)) }));
        notify(`Saved “${summary(res.data).title}”`);
      } else {
        const res = await adminCreate(adminKey, resource, editing.values);
        setState((s) => ({ ...s, items: [res.data, ...s.items] }));
        notify(`Added “${summary(res.data).title}”`);
      }
      setEditing(null);
    } catch (err) {
      if (err.status === 401) return logout();
      if (err.details) setErrors(err.details);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const name = summary(item).title;
    if (!window.confirm(`Delete “${name}”? This cannot be undone.`)) return;
    try {
      await adminDelete(adminKey, resource, item.id);
      setState((s) => ({ ...s, items: s.items.filter((it) => it.id !== item.id) }));
      setEditing(null);
      notify(`Deleted “${name}”`);
    } catch (err) {
      if (err.status === 401) return logout();
      notify(err.message, 'error');
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-display font-semibold">{title}</h1>
          {intro && <p className="mt-1 max-w-2xl text-sm text-ink-500">{intro}</p>}
        </div>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <button
            type="button"
            onClick={openNew}
            disabled={limitReached}
            className="btn-primary self-start px-6 py-3 sm:self-auto"
          >
            + Add {itemName}
          </button>
          {maxItems && (
            <span className={`text-xs font-semibold ${limitReached ? 'text-red-600' : 'text-ink-500'}`}>
              {state.items.length} of {maxItems} used{limitReached ? ' — limit reached' : ''}
            </span>
          )}
        </div>
      </div>

      {state.items.length > 4 && (
        <label className="relative mb-5 block max-w-sm">
          <span className="sr-only">Search</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-300" />
          <input type="search" className="input pl-11" placeholder={`Search ${title.toLowerCase()}…`} value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      )}

      {state.loading && state.items.length === 0 && <LoadingBlock />}
      {state.error && <ErrorBlock error={state.error} onRetry={() => load()} />}
      {!state.loading && !state.error && filtered.length === 0 && (
        <EmptyBlock title={search ? 'No matches' : `No ${title.toLowerCase()} yet`}>
          {search ? 'Try another search.' : `Click “Add ${itemName}” to create the first one.`}
        </EmptyBlock>
      )}

      <ul className="space-y-3">
        {filtered.map((item) => {
          const s = summary(item);
          const url = viewUrl?.(item);
          return (
            <li key={item.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              {s.image ? (
                <img src={mediaUrl(s.image)} alt="" className="h-20 w-full shrink-0 rounded-xl object-cover sm:h-16 sm:w-24" />
              ) : thumbnails ? (
                <div className="hidden h-16 w-24 shrink-0 rounded-xl bg-gradient-to-br from-ink-900 to-ink-700 sm:block" aria-hidden />
              ) : null}
              <button type="button" onClick={() => openEdit(item)} className="min-w-0 flex-1 text-left">
                <p className="font-semibold text-ink-900 hover:underline">{s.title}</p>
                {s.subtitle && <p className="mt-0.5 line-clamp-1 text-sm text-ink-500">{s.subtitle}</p>}
                {s.badges?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {s.badges.filter(Boolean).map((b) => (
                      <span key={b.text} className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${TONES[b.tone || 'gray']}`}>{b.text}</span>
                    ))}
                  </div>
                )}
              </button>
              <div className="flex shrink-0 items-center gap-2">
                {url && (
                  <a href={url} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2">View</a>
                )}
                <button type="button" onClick={() => openEdit(item)} className="btn-dark px-4 py-2">Edit</button>
                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-300 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Delete ${s.title}`}
                >
                  <TrashIcon width={18} height={18} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* ------------------------------ Editor ------------------------------ */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/50 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <form
            onSubmit={save}
            noValidate
            role="dialog"
            aria-modal="true"
            aria-labelledby="editor-title"
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-ink-100 bg-white px-5 py-4 sm:px-7">
              <h2 id="editor-title" className="text-xl font-semibold">
                {editing.id ? `Edit ${itemName}` : `New ${itemName}`}
              </h2>
              <button type="button" onClick={close} className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink-50" aria-label="Close">
                <CloseIcon />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              <DynamicForm fields={formFields} values={editing.values} errors={errors} onChange={(values) => setEditing((ed) => ({ ...ed, values }))} />
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-ink-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              {editing.id ? (
                <button type="button" onClick={() => remove(state.items.find((i) => i.id === editing.id))} className="text-sm font-semibold text-red-600 hover:underline">
                  Delete this {itemName}
                </button>
              ) : <span />}
              <div className="flex gap-2">
                <button type="button" onClick={close} className="btn-ghost flex-1 sm:flex-none">Cancel</button>
                <button type="submit" className="btn-primary flex-1 px-7 sm:flex-none" disabled={saving}>
                  {saving ? (<><Spinner className="h-4 w-4" /> Saving…</>) : 'Save'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
