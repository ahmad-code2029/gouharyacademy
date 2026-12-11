import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getAchievements, getArticles, getPrograms } from '../services/api.js';
import AchievementCard from '../components/AchievementCard.jsx';
import ArticleCard from '../components/ArticleCard.jsx';
import ProgramCard from '../components/ProgramCard.jsx';
import AnnouncementList from '../components/AnnouncementList.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import ContentMarker from '../components/ContentMarker.jsx';
import { ErrorBlock, SkeletonCards } from '../components/StatusState.jsx';
import { ArrowRight, CheckIcon } from '../components/Icons.jsx';
import { mediaUrl } from '../utils/media.js';

export default function Home() {
  useDocumentTitle('');
  const { academy, announcements, loading: academyLoading, error: academyError, reload } = useAcademy();
  const featured = useApi((opts) => getPrograms({ featured: 'true', limit: 3 }, opts), []);
  const latestArticles = useApi((opts) => getArticles({ limit: 3 }, opts), []);
  const achievements = useApi((opts) => getAchievements({ featured: 'true', limit: 3 }, opts), []);

  const highlights = Array.isArray(academy?.highlights) ? academy.highlights : [];

  return (
    <>
      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        {/* Decorative facets echoing the "gem" brand mark */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -right-24 h-[28rem] w-[28rem] rotate-45 rounded-[3rem] bg-gold-500/15" />
          <div className="absolute top-40 -right-10 h-64 w-64 rotate-45 rounded-[2rem] border border-gold-300/30" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rotate-45 rounded-[2.5rem] bg-ink-700/60" />
        </div>
        {academy?.heroImageUrl && (
          <img
            src={mediaUrl(academy.heroImageUrl)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
          />
        )}

        <div className="container-page relative grid gap-10 py-16 sm:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:py-28">
          <div>
            <p className="eyebrow mb-4 text-gold-300">Welcome to {academy?.name || 'Gouhary Academy'}</p>
            <h1 className="text-hero font-semibold text-white">
              Learn with purpose.
              <br />
              <span className="text-gold-400 italic">Grow</span> with confidence.
            </h1>
            <p className="mt-6 max-w-xl text-lead text-ink-200">
              {academy?.tagline && academy.tagline !== 'Learn with purpose. Grow with confidence.'
                ? academy.tagline
                : 'Small classes, experienced instructors and programs built around real results — for school students, exam candidates and lifelong learners.'}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="btn-primary px-7 py-3.5 text-base">
                Enroll now <ArrowRight width={18} height={18} />
              </Link>
              <Link
                to="/programs"
                className="btn border border-white/25 px-7 py-3.5 text-base text-white hover:bg-white/10"
              >
                Explore programs
              </Link>
            </div>
            <ContentMarker className="mt-6">Hero headline, tagline &amp; photo from the Facebook post</ContentMarker>
          </div>

          {/* Highlights panel */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {(highlights.length ? highlights : [{}, {}, {}, {}]).slice(0, 4).map((h, i) => (
              <div
                key={i}
                className={`rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm sm:p-6 ${
                  i % 2 === 1 ? 'translate-y-4' : ''
                }`}
              >
                <p className="font-display text-3xl font-semibold text-gold-300 sm:text-4xl">
                  {h.value ?? (academyLoading ? '…' : '—')}
                </p>
                <p className="mt-1 text-sm text-ink-200">{h.label ?? ''}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {academyError && (
        <div className="container-page mt-8">
          <ErrorBlock error={academyError} onRetry={reload} title="Couldn't load academy details" />
        </div>
      )}

      {/* ------------------------- FEATURED PROGRAMS ------------------------- */}
      <section className="container-page py-16 sm:py-24">
        <SectionHeading
          eyebrow="Featured programs"
          title="Courses students love"
          action={
            <Link to="/programs" className="btn-ghost">
              View all programs <ArrowRight width={16} height={16} />
            </Link>
          }
        >
          Hand-picked courses with seats open this term.
        </SectionHeading>

        {featured.loading && <SkeletonCards count={3} />}
        {featured.error && <ErrorBlock error={featured.error} onRetry={featured.reload} />}
        {featured.data && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.data.data.map((p) => (
              <ProgramCard key={p.id} program={p} />
            ))}
          </div>
        )}
      </section>

      {/* --------------------------- WHY US / STRENGTHS --------------------------- */}
      <section className="bg-white py-16 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow mb-2">Why Gouhary Academy</p>
            <h2 className="text-display font-semibold">A place where every student is seen.</h2>
            <p className="mt-4 text-ink-500">{academy?.overview}</p>
            <Link to="/about" className="btn-dark mt-6">
              About the academy <ArrowRight width={16} height={16} />
            </Link>
            <div>
              <ContentMarker className="mt-4">Selling points from Facebook</ContentMarker>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {(academy?.strengths ?? []).map((s, i) => (
              <li key={s} className="flex gap-4 rounded-2xl border border-ink-100 bg-paper p-5">
                <span className="font-display text-2xl font-semibold text-gold-500">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex items-start gap-2 pt-1 font-semibold text-ink-800">
                  <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-emerald-600" />
                  {s}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ----------------------------- ACHIEVEMENTS ----------------------------- */}
      {achievements.data?.data?.length > 0 && (
        <section className="container-page pt-16 sm:pt-24">
          <SectionHeading
            eyebrow="Proud moments"
            title="Our achievements"
            action={
              <Link to="/about#achievements" className="btn-ghost">
                See all <ArrowRight width={16} height={16} />
              </Link>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.data.data.map((a) => (
              <AchievementCard key={a.id} achievement={a} />
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------- ANNOUNCEMENTS ---------------------------- */}
      <section className="container-page py-16 sm:py-24">
        <SectionHeading eyebrow="Latest news" title="Announcements">
          Updates, events and registration news from the academy.
        </SectionHeading>
        {academyLoading ? <SkeletonCards count={3} /> : <AnnouncementList items={announcements.slice(0, 3)} />}
        <ContentMarker className="mt-4">Copy recent Facebook posts into the Announcement table</ContentMarker>
      </section>

      {/* --------------------------- LATEST ARTICLES --------------------------- */}
      {latestArticles.data?.data?.length > 0 && (
        <section className="container-page pb-16 sm:pb-24">
          <SectionHeading
            eyebrow="From the blog"
            title="Latest articles"
            action={
              <Link to="/articles" className="btn-ghost">
                All articles <ArrowRight width={16} height={16} />
              </Link>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latestArticles.data.data.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}

      {/* -------------------------------- CTA -------------------------------- */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-gold-500 px-6 py-12 text-white sm:px-12 sm:py-16">
          <div aria-hidden className="absolute -top-16 -right-16 h-56 w-56 rotate-45 rounded-[2rem] bg-white/15" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-display font-semibold">Ready to start learning?</h2>
              <p className="mt-2 text-white/90">
                Send us a quick inquiry — we&apos;ll help you choose the right program and schedule.
              </p>
            </div>
            <Link to="/contact" className="btn bg-white px-7 py-3.5 text-base text-ink-900 hover:bg-ink-50">
              Send an inquiry <ArrowRight width={18} height={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
