import { Link, useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getArticle } from '../services/api.js';
import RichText from '../components/RichText.jsx';
import MediaEmbed from '../components/MediaEmbed.jsx';
import { ErrorBlock, LoadingBlock } from '../components/StatusState.jsx';
import { ArrowRight } from '../components/Icons.jsx';
import { mediaUrl } from '../utils/media.js';

const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

export default function ArticleDetail() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useApi((opts) => getArticle(slug, opts), [slug]);
  const article = data?.data;
  useDocumentTitle(article?.title || 'Article');

  if (loading) return <LoadingBlock label="Loading article…" />;
  if (error)
    return (
      <div className="container-page py-16">
        <ErrorBlock
          error={error}
          onRetry={error.status === 404 ? undefined : reload}
          title={error.status === 404 ? 'Article not found' : "Couldn't load the article"}
        />
        <div className="mt-6 text-center">
          <Link to="/articles" className="btn-ghost">← All articles</Link>
        </div>
      </div>
    );

  return (
    <article className="pb-8">
      <header className="bg-white">
        <div className="container-page max-w-3xl py-10 sm:py-14">
          <Link to="/articles" className="text-sm font-semibold text-gold-700 hover:text-gold-600">← All articles</Link>
          <h1 className="mt-4 text-display font-semibold">{article.title}</h1>
          <p className="mt-3 text-sm text-ink-500">
            {article.author && <span className="font-semibold text-ink-700">{article.author}</span>}
            {article.author && article.publishedAt && ' · '}
            {article.publishedAt && <time dateTime={article.publishedAt}>{fmt.format(new Date(article.publishedAt))}</time>}
          </p>
        </div>
      </header>

      <div className="container-page max-w-3xl">
        {article.coverImageUrl && (
          <img src={mediaUrl(article.coverImageUrl)} alt="" className="mt-8 aspect-[16/9] w-full rounded-3xl object-cover" />
        )}
        {article.videoUrl && <MediaEmbed url={article.videoUrl} title={article.title} className="mt-8" />}

        <div className="mt-10">
          <RichText text={article.content} />
        </div>

        <div className="mt-14 flex flex-col gap-4 rounded-3xl bg-ink-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-display text-xl font-semibold">Interested in studying with us?</p>
            <p className="text-sm text-ink-200">Send a quick inquiry and we’ll help you pick a course.</p>
          </div>
          <Link to="/contact" className="btn-primary shrink-0">
            Send an inquiry <ArrowRight width={16} height={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
