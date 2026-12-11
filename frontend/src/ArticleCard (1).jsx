import { mediaUrl } from '../utils/media.js';

const fmt = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });

export default function AchievementCard({ achievement: a, dark = false }) {
  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border ${
        dark ? 'border-white/10 bg-white/5 text-white' : 'card'
      }`}
    >
      {a.imageUrl && <img src={mediaUrl(a.imageUrl)} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />}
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
        {a.description && <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-ink-200' : 'text-ink-500'}`}>{a.description}</p>}
      </div>
    </article>
  );
}
