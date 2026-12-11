import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getArticles } from '../services/api.js';
import ArticleCard from '../components/ArticleCard.jsx';
import { EmptyBlock, ErrorBlock, SkeletonCards } from '../components/StatusState.jsx';
import { mediaUrl } from '../utils/media.js';

export default function Articles() {
  useDocumentTitle('Articles');
  const { data, loading, error, reload } = useApi((opts) => getArticles({}, opts), []);
  const articles = data?.data ?? [];
  const [first, ...rest] = articles;

  return (
    <>
      <section className="border-b border-ink-100 bg-white">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow mb-2">Articles &amp; news</p>
          <h1 className="text-display font-semibold">From the academy</h1>
          <p className="mt-3 max-w-2xl text-lead text-ink-500">Study tips, student stories and the latest news from Gouhary Academy.</p>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        {loading && <SkeletonCards count={3} />}
        {error && <ErrorBlock error={error} onRetry={reload} title="Couldn't load articles" />}
        {!loading && !error && articles.length === 0 && (
          <EmptyBlock title="No articles yet">New articles will appear here soon.</EmptyBlock>
        )}

        {first && (
          <Link to={`/articles/${first.slug}`} className="card group mb-8 grid overflow-hidden md:grid-cols-2">
            {first.coverImageUrl ? (
              <img src={mediaUrl(first.coverImageUrl)} alt="" className="aspect-[16/10] h-full w-full object-cover" />
            ) : (
              <div className="relative aspect-[16/10] overflow-hidden bg-ink-900" aria-hidden>
                <div className="absolute -top-10 -right-10 h-48 w-48 rotate-45 rounded-[2rem] bg-gold-500/25" />
              </div>
            )}
            <div className="flex flex-col justify-center p-6 sm:p-10">
              <p className="eyebrow mb-3">Latest</p>
              <h2 className="text-2xl font-semibold group-hover:underline sm:text-3xl">{first.title}</h2>
              {first.excerpt && <p className="mt-3 text-ink-500">{first.excerpt}</p>}
              <p className="mt-5 text-sm font-semibold text-gold-700">Read article →</p>
            </div>
          </Link>
        )}

        {rest.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) => <ArticleCard key={a.id} article={a} />)}
          </div>
        )}
      </section>
    </>
  );
}
