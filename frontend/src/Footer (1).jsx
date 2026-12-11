import { MegaphoneIcon } from './Icons.jsx';
import { mediaUrl } from '../utils/media.js';

const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function AnnouncementList({ items = [] }) {
  if (!items.length) {
    return <p className="text-sm text-ink-500">No announcements right now — check back soon.</p>;
  }
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {items.map((a) => (
        <li key={a.id} className="card relative flex flex-col overflow-hidden p-5">
          {a.imageUrl && <img src={mediaUrl(a.imageUrl)} alt="" loading="lazy" className="-mx-5 -mt-5 mb-4 aspect-[16/9] w-[calc(100%+2.5rem)] max-w-none object-cover" />}
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-500">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold-100 text-gold-700">
              <MegaphoneIcon width={15} height={15} />
            </span>
            <time dateTime={a.publishedAt}>{fmt.format(new Date(a.publishedAt))}</time>
            {a.pinned && (
              <span className="ml-auto rounded-full bg-ink-900 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                Pinned
              </span>
            )}
          </div>
          <h3 className="font-display text-lg leading-snug font-semibold text-ink-900">{a.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">{a.body}</p>
        </li>
      ))}
    </ul>
  );
}
