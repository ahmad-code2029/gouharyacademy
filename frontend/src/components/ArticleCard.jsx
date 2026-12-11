import { Link } from 'react-router-dom';
import { mediaUrl } from '../utils/media.js';

const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

export default function ArticleCard({ article }) {
  return (
    <Link to={`/articles/${article.slug}`} className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      {article.coverImageUrl ? (
        <img src={mediaUrl(article.coverImageUrl)} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
      ) : (
        <div className="h-2 w-full bg-gradient-to-r from-ink-900 via-ink-700 to-gold-500" aria-hidden />
      )}
      <div className="flex flex-1 flex-col p-6">
        {article.publishedAt && (
          <time dateTime={article.publishedAt} className="text-xs font-semibold text-ink-500">
            {fmt.format(new Date(article.publishedAt))}
          </time>
        )}
        <h3 className="mt-2 text-xl leading-snug font-semibold text-ink-900 group-hover:underline">{article.title}</h3>
        {article.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-500">{article.excerpt}</p>}
        <p className="mt-auto pt-5 text-sm font-semibold text-gold-700">Read more →</p>
      </div>
    </Link>
  );
}
