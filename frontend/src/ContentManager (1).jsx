import { useEffect, useRef, useState } from 'react';
import { useAdmin } from './AdminLayout.jsx';
import { Spinner } from '../StatusState.jsx';
import { CloseIcon, TrashIcon } from '../Icons.jsx';
import { adminDeleteMedia, adminListMedia, adminUploadMedia } from '../../services/api.js';
import { mediaUrl } from '../../utils/media.js';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif';
const MAX_MB = 15;

/**
 * Hook: upload a picture file and get back its URL.
 *   const { upload, uploading, error } = useImageUpload();
 *   const url = await upload(file);   // "/api/media/abc123" or null on error
 */
export function useImageUpload() {
  const { auth, logout } = useAdmin();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file) => {
    setError('');
    if (!file) return null;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      setError('Please choose a picture (JPG, PNG, WebP or GIF).');
      return null;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`This picture is too large (max ${MAX_MB} MB).`);
      return null;
    }
    setUploading(true);
    try {
      const res = await adminUploadMedia(auth, file);
      return res.data.url;
    } catch (err) {
      if (err.status === 401) logout();
      setError(err.message);
      return null;
    } finally {
      setUploading(false);
    }
  };

  return { upload, uploading, error, setError };
}

/**
 * Picture field used in every admin form:
 *   [ preview ]  Upload from computer · Choose from library · Remove
 *   (drag & drop a picture onto the box also works)
 *   + an optional text box to paste a link instead
 */
export default function ImageUploader({ id, value, onChange, placeholder, invalid, describedBy }) {
  const inputRef = useRef(null);
  const { upload, uploading, error } = useImageUpload();
  const [dragging, setDragging] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [library, setLibrary] = useState(false);

  const handleFiles = async (files) => {
    const url = await upload(files?.[0]);
    if (url) onChange(url);
  };

  const isUploaded = value?.startsWith('/api/media/');

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col gap-4 rounded-2xl border-2 border-dashed p-4 transition sm:flex-row sm:items-center ${
          dragging ? 'border-gold-500 bg-gold-100/60' : invalid ? 'border-red-400 bg-white' : 'border-ink-200 bg-white'
        }`}
      >
        <div className="relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50 sm:w-40">
          {value ? (
            <img src={mediaUrl(value)} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="px-3 text-center text-xs text-ink-300">No picture yet</span>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-ink-900">
              <Spinner />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="btn-dark px-4 py-2">
              {uploading ? 'Uploading…' : value ? 'Replace picture' : 'Upload from computer'}
            </button>
            <button type="button" onClick={() => setLibrary(true)} disabled={uploading} className="btn-ghost px-4 py-2">
              Choose from library
            </button>
            {value && (
              <button type="button" onClick={() => onChange('')} disabled={uploading} className="px-2 text-sm font-semibold text-red-600 hover:underline">
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-ink-500">
            Or drag a picture here. JPG, PNG, WebP or GIF up to {MAX_MB} MB — it is resized and compressed automatically.
          </p>
          <button type="button" onClick={() => setShowLink((v) => !v)} className="mt-1 text-xs font-semibold text-ink-500 underline underline-offset-2 hover:text-ink-900">
            {showLink ? 'Hide link box' : 'Paste a link instead'}
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = ''; // allow choosing the same file again
          }}
        />
      </div>

      {(showLink || (value && !isUploaded)) && (
        <input
          id={id}
          className="input mt-3"
          placeholder={placeholder || 'https://… or /images/photo.jpg'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid}
          aria-describedby={describedBy}
        />
      )}
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}

      {library && (
        <MediaLibrary
          onClose={() => setLibrary(false)}
          onPick={(url) => {
            onChange(url);
            setLibrary(false);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------ Library pop-up ------------------------------ */

export function MediaLibrary({ onClose, onPick }) {
  const { auth, logout, notify } = useAdmin();
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const { upload, uploading, error: uploadError } = useImageUpload();
  const inputRef = useRef(null);

  useEffect(() => {
    const c = new AbortController();
    adminListMedia(auth, { signal: c.signal })
      .then((res) => setState({ loading: false, error: '', items: res.data }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 401) logout();
        setState({ loading: false, error: err.message, items: [] });
      });
    return () => c.abort();
  }, [auth, logout]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const remove = async (item) => {
    if (!window.confirm(`Delete “${item.filename}” from the library? Pages still using it will show no picture.`)) return;
    try {
      await adminDeleteMedia(auth, item.id);
      setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== item.id) }));
      notify('Picture deleted');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const uploadNew = async (files) => {
    const url = await upload(files?.[0]);
    if (url) onPick(url);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink-950/50 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="lib-title" className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-ink-100 bg-white px-5 py-4">
          <h2 id="lib-title" className="text-xl font-semibold">Picture library</h2>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="btn-primary px-4 py-2">
              {uploading ? (<><Spinner className="h-4 w-4" /> Uploading…</>) : '+ Upload new'}
            </button>
            <button type="button" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink-50" aria-label="Close">
              <CloseIcon />
            </button>
          </div>
          <input ref={inputRef} type="file" accept={ACCEPT} className="hidden" onChange={(e) => { uploadNew(e.target.files); e.target.value = ''; }} />
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {uploadError && <p role="alert" className="mb-3 text-sm font-medium text-red-600">{uploadError}</p>}
          {state.loading && <div className="flex justify-center py-10 text-ink-500"><Spinner /></div>}
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          {!state.loading && !state.error && state.items.length === 0 && (
            <p className="py-10 text-center text-sm text-ink-500">No pictures uploaded yet. Click “Upload new”.</p>
          )}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {state.items.map((item) => (
              <li key={item.id} className="group relative overflow-hidden rounded-xl border border-ink-100 bg-white">
                <button type="button" onClick={() => onPick(item.url)} className="block w-full text-left" title={`Use ${item.filename}`}>
                  <img src={mediaUrl(item.url)} alt="" loading="lazy" className="aspect-square w-full object-cover transition group-hover:opacity-90" />
                  <span className="block truncate px-2 py-1.5 text-xs text-ink-500">{item.filename}</span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="absolute top-1.5 right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-500 shadow hover:text-red-600"
                  aria-label={`Delete ${item.filename}`}
                >
                  <TrashIcon width={15} height={15} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
