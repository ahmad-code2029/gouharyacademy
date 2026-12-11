import { useRef, useState } from 'react';
import MediaEmbed, { getVideoEmbed } from '../MediaEmbed.jsx';
import RichText from '../RichText.jsx';
import ImageUploader, { MediaLibrary, useImageUpload } from './ImageUploader.jsx';

/**
 * Field definition used by the admin forms:
 * {
 *   name: 'title', label: 'Title', type: 'text' | 'textarea' | 'select' | 'checkbox' | 'number'
 *        | 'date' | 'image' | 'video' | 'lines' | 'pairs' | 'content',
 *   required, help, placeholder, options: [{ value, label }], rows, full (span both columns)
 * }
 */

/* ---------- convert between API values and form (string) values ---------- */

export function toFormValues(fields, item = {}) {
  const v = {};
  for (const f of fields) {
    const raw = item?.[f.name];
    if (f.type === 'checkbox') v[f.name] = Boolean(raw ?? f.default ?? false);
    else if (f.type === 'date') v[f.name] = raw ? new Date(raw).toISOString().slice(0, 10) : '';
    else if (f.type === 'lines') v[f.name] = Array.isArray(raw) ? raw.join('\n') : raw ?? '';
    else if (f.type === 'pairs')
      v[f.name] = Array.isArray(raw) ? raw.map((p) => `${p.label} | ${p.value}`).join('\n') : raw ?? '';
    else if (f.type === 'number') v[f.name] = raw ?? f.default ?? 0;
    else v[f.name] = raw ?? f.default ?? '';
  }
  return v;
}

/* --------------------------------- Form --------------------------------- */

export default function DynamicForm({ fields, values, errors = {}, onChange }) {
  const set = (name, value) => onChange({ ...values, [name]: value });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={f.full || ['textarea', 'content', 'image', 'video', 'lines', 'pairs'].includes(f.type) ? 'sm:col-span-2' : ''}>
          <Field field={f} value={values[f.name]} error={errors[f.name]} onChange={(val) => set(f.name, val)} />
        </div>
      ))}
    </div>
  );
}

function Field({ field: f, value, error, onChange }) {
  const id = `f-${f.name}`;
  const common = {
    id,
    name: f.name,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-err` : f.help ? `${id}-help` : undefined,
  };

  const label =
    f.type === 'checkbox' ? null : (
      <label htmlFor={id} className="label">
        {f.label} {f.required && <span className="text-red-600">*</span>}
      </label>
    );

  let control;
  switch (f.type) {
    case 'textarea':
    case 'lines':
    case 'pairs':
      control = (
        <textarea
          {...common}
          className="input min-h-24 resize-y"
          rows={f.rows || 4}
          placeholder={f.placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case 'content':
      control = <ContentEditor common={common} value={value} onChange={onChange} placeholder={f.placeholder} />;
      break;
    case 'select':
      control = (
        <select {...common} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
      break;
    case 'checkbox':
      control = (
        <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-100 bg-white p-3.5 hover:border-ink-200">
          <input
            {...common}
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-ink-900"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span>
            <span className="block text-sm font-semibold text-ink-800">{f.label}</span>
            {f.help && <span className="block text-xs text-ink-500">{f.help}</span>}
          </span>
        </label>
      );
      break;
    case 'password':
      control = (
        <input {...common} type="password" autoComplete="new-password" className="input" placeholder={f.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      );
      break;
    case 'email':
      control = (
        <input {...common} type="email" autoComplete="off" inputMode="email" className="input" placeholder={f.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      );
      break;
    case 'number':
      control = <input {...common} type="number" className="input" value={value} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'date':
      control = <input {...common} type="date" className="input" value={value} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'image':
      control = (
        <ImageUploader
          id={id}
          value={value}
          onChange={onChange}
          placeholder={f.placeholder}
          invalid={Boolean(error)}
          describedBy={common['aria-describedby']}
        />
      );
      break;
    case 'video':
      control = (
        <div className="space-y-3">
          <input
            {...common}
            className="input"
            placeholder={f.placeholder || 'https://www.youtube.com/watch?v=…'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (getVideoEmbed(value) ? (
            <div className="max-w-md"><MediaEmbed url={value} /></div>
          ) : (
            <p className="text-xs font-medium text-amber-700">This doesn't look like a YouTube, Vimeo or .mp4 link yet.</p>
          ))}
        </div>
      );
      break;
    default:
      control = (
        <input {...common} type="text" className="input" placeholder={f.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      );
  }

  return (
    <div>
      {label}
      {control}
      {f.help && f.type !== 'checkbox' && <p id={`${id}-help`} className="mt-1.5 text-xs text-ink-500">{f.help}</p>}
      {error && <p id={`${id}-err`} className="mt-1.5 text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}

/* ----------------------- Article text editor + preview ----------------------- */

const SNIPPETS = [
  { label: 'Heading', text: '\n\n## Your heading\n\n' },
  { label: 'Bold', text: '**bold text**' },
  { label: 'List', text: '\n\n- First point\n- Second point\n\n' },
  { label: 'Quote', text: '\n\n> A short quote\n\n' },
  { label: 'YouTube', text: '\n\nhttps://www.youtube.com/watch?v=VIDEO_ID\n\n' },
];

function ContentEditor({ common, value, onChange, placeholder }) {
  const [tab, setTab] = useState('write');
  const { upload, uploading, error: uploadError } = useImageUpload();
  const [library, setLibrary] = useState(false);
  const fileRef = useRef(null);

  const insertPicture = (url) => url && insert(`\n\n${url}\n\n`);

  const insert = (snippet) => {
    const el = document.getElementById(common.id);
    if (!el) return onChange(`${value}${snippet}`);
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + snippet + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + snippet.length;
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-ink-200 bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-ink-100 bg-ink-50/70 px-2 py-1.5">
        {['write', 'preview'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${tab === t ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'}`}
          >
            {t}
          </button>
        ))}
        {tab === 'write' && (
          <div className="ml-auto flex flex-wrap gap-1">
            {SNIPPETS.map((s) => (
              <button key={s.label} type="button" onClick={() => insert(s.text)} className="rounded-lg px-2 py-1 text-xs font-semibold text-ink-700 hover:bg-white">
                + {s.label}
              </button>
            ))}
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="rounded-lg px-2 py-1 text-xs font-semibold text-ink-700 hover:bg-white">
              {uploading ? 'Uploading…' : '+ Picture'}
            </button>
            <button type="button" onClick={() => setLibrary(true)} className="rounded-lg px-2 py-1 text-xs font-semibold text-ink-700 hover:bg-white">
              + From library
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                insertPicture(await upload(file));
              }}
            />
          </div>
        )}
      </div>
      {uploadError && <p role="alert" className="border-b border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">{uploadError}</p>}
      {library && (
        <MediaLibrary
          onClose={() => setLibrary(false)}
          onPick={(url) => {
            setLibrary(false);
            insertPicture(url);
          }}
        />
      )}
      {tab === 'write' ? (
        <textarea
          {...common}
          className="block min-h-80 w-full resize-y border-0 p-4 text-base leading-relaxed text-ink-900 focus:ring-0 focus:outline-none"
          placeholder={placeholder || 'Write your article here…\n\nLeave an empty line between paragraphs.'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="min-h-80 p-5">
          {value.trim() ? <RichText text={value} /> : <p className="text-sm text-ink-300">Nothing to preview yet.</p>}
        </div>
      )}
    </div>
  );
}
