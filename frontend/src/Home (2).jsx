import { Link } from 'react-router-dom';
import { useAcademy } from '../context/AcademyContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useApi } from '../hooks/useApi.js';
import { getAchievements, getTeachers } from '../services/api.js';
import TeacherCard from '../components/TeacherCard.jsx';
import AchievementCard from '../components/AchievementCard.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import ContentMarker from '../components/ContentMarker.jsx';
import { ErrorBlock, LoadingBlock } from '../components/StatusState.jsx';
import { ArrowRight, CheckIcon } from '../components/Icons.jsx';
import { mediaUrl } from '../utils/media.js';

export default function About() {
  useDocumentTitle('About');
  const { academy, loading, error, reload } = useAcademy();
  const teachers = useApi((opts) => getTeachers(opts), []);
  const achievements = useApi((opts) => getAchievements({}, opts), []);

  if (loading) return <LoadingBlock label="Loading academy details…" />;
  if (error || !academy)
    return (
      <div className="container-page py-16">
        <ErrorBlock error={error} onRetry={reload} title="Couldn't load academy details" />
      </div>
    );

  const highlights = Array.isArray(academy.highlights) ? academy.highlights : [];

  return (
    <>
      <section className="bg-white">
        <div className="container-page grid gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow mb-2">About us</p>
            <h1 className="text-hero font-semibold">{academy.name}</h1>
            <p className="mt-5 text-lead text-ink-500">{academy.overview}</p>
            <ContentMarker className="mt-4">“About” text from the Facebook page</ContentMarker>
          </div>
          <div className="relative">
            {academy.heroImageUrl ? (
              <img src={mediaUrl(academy.heroImageUrl)} alt={`${academy.name} classroom`} className="aspect-[4/3] w-full rounded-3xl object-cover" />
            ) : (
              <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-3xl bg-ink-900">
                <div aria-hidden className="absolute h-2/3 w-2/3 rotate-45 rounded-[2.5rem] bg-gold-500/20" />
                <div aria-hidden className="absolute h-1/3 w-1/3 rotate-45 rounded-[1.5rem] border-2 border-gold-300/60" />
                <ContentMarker className="relative">Academy photo from Facebook</ContentMarker>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="container-page grid gap-5 py-16 md:grid-cols-2">
        <article className="card p-7 sm:p-9">
          <p className="eyebrow mb-3">Our mission</p>
          <p className="font-display text-xl leading-relaxed font-medium text-ink-900 sm:text-2xl">{academy.mission}</p>
        </article>
        {academy.vision && (
          <article className="card bg-ink-900 p-7 text-white sm:p-9">
            <p className="eyebrow mb-3 text-gold-300">Our vision</p>
            <p className="font-display text-xl leading-relaxed font-medium sm:text-2xl">{academy.vision}</p>
          </article>
        )}
      </section>

      {/* Highlights */}
      {highlights.length > 0 && (
        <section className="container-page">
          <dl className="grid grid-cols-2 gap-4 rounded-3xl border border-ink-100 bg-white p-6 sm:p-8 lg:grid-cols-4">
            {highlights.map((h) => (
              <div key={h.label} className="flex flex-col text-center">
                <dt className="order-2 text-sm text-ink-500">{h.label}</dt>
                <dd className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">{h.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Teachers */}
      {teachers.data?.data?.length > 0 && (
        <section id="teachers" className="container-page scroll-mt-24 pt-16">
          <SectionHeading eyebrow="Our team" title="Meet our teachers">
            Experienced instructors who care about every student’s progress.
          </SectionHeading>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teachers.data.data.map((t) => <TeacherCard key={t.id} teacher={t} />)}
          </div>
        </section>
      )}

      {/* Achievements */}
      {achievements.data?.data?.length > 0 && (
        <section id="achievements" className="mt-16 scroll-mt-24 bg-ink-900 py-16">
          <div className="container-page">
            <p className="eyebrow mb-2 text-gold-300">Proud moments</p>
            <h2 className="text-display mb-8 font-semibold text-white sm:mb-10">Our achievements</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.data.data.map((a) => <AchievementCard key={a.id} achievement={a} dark />)}
            </div>
          </div>
        </section>
      )}

      {/* Strengths */}
      <section className="container-page py-16">
        <h2 className="text-display mb-8 font-semibold">Key strengths</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {academy.strengths.map((s) => (
            <li key={s} className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-white p-5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                <CheckIcon width={18} height={18} />
              </span>
              <span className="pt-1 font-semibold text-ink-800">{s}</span>
            </li>
          ))}
        </ul>
        <Link to="/contact" className="btn-primary mt-10 px-7 py-3.5 text-base">
          Talk to us about enrolling <ArrowRight width={18} height={18} />
        </Link>
      </section>
    </>
  );
}
