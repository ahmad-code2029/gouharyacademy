import { useEffect, useState } from 'react';
import { mediaUrl } from '../utils/media.js';

const fmt = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });

export default function AchievementCard({ achievement: a, dark = false }) {
  const [zoom, setZoom] = useState(false);

  // Close the full-size view with Escape
  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (e) => e.key === 'Escape' && setZoom(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoom]);

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border ${
        dark ? 'border-white/10 bg-white/5 text-white' : 'card'
      }`}
    >
      {a.imageUrl && (
        /* Whole picture is visible (object-contain = never cropped). Click to see it full size. */
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="group relative block w-full bg-[#ffffff] p-2"
          aria-label={`View full picture: ${a.title}`}
        >
          <img
            src={mediaUrl(a.imageUrl)}
            alt={a.studentName ? `${a.title} — ${a.studentName}` : a.title}
            loading="lazy"
            className="mx-auto max-h-80 w-full object-contain"
          />
          <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
            🔍 View full size
          </span>
        </button>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${dark ? 'bg-gold-500/20 text-gold-300' : 'bg-gold-100 text-gold-700'}`}>
            {a.category}
          </span>
          {a.date && (
            <time dateTime={a.date} className={`text-xs font-semibold ${dark ? 'text-ink-200' : 'text-ink-500'}`}>
              {fmt.format(new Date(a.date))}
            </time>
          )}
        </div>
        {a.stat && (
          <p className={`font-display text-4xl leading-none font-semibold ${dark ? 'text-gold-300' : 'text-gold-600'}`}>{a.stat}</p>
        )}
        <h3 className={`mt-2 text-lg leading-snug font-semibold ${dark ? 'text-white' : 'text-ink-900'}`}>{a.title}</h3>
        {a.studentName && (
          <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold ${dark ? 'text-gold-300' : 'text-gold-700'}`}>
            <span aria-hidden>🎓</span> {a.studentName}
          </p>
        )}
        {a.description && <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-ink-200' : 'text-ink-500'}`}>{a.description}</p>}
      </div>

      {/* Full-size picture viewer */}
      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={a.title}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoom(false)}
        >
          <img src={mediaUrl(a.imageUrl)} alt={a.title} className="max-h-[90dvh] max-w-full rounded-lg bg-white object-contain" />
          <button
            type="button"
            onClick={() => setZoom(false)}
            className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25"
            aria-label="Close"
          >
            ×
          </button>
        </div>
      )}
    </article>
  );
}
