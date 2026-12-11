import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getPrograms } from '../services/api.js';
import ProgramCard from '../components/ProgramCard.jsx';
import { EmptyBlock, ErrorBlock, SkeletonCards } from '../components/StatusState.jsx';

/**
 * /upcoming — courses whose next start date is today or later, soonest first.
 * Set "Next start date" (and the Google Form link) in Admin → Courses.
 */
export default function Upcoming() {
  useDocumentTitle('Upcoming classes');
  const { data, loading, error, reload } = useApi((opts) => getPrograms({}, opts), []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = (data?.data ?? [])
    .filter((p) => p.startDate && new Date(p.startDate) >= today)
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  return (
    <>
      <section className="border-b border-ink-100 bg-white">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow mb-2">New groups</p>
          <h1 className="text-display font-semibold">Upcoming classes</h1>
          <p className="mt-3 max-w-2xl text-lead text-ink-500">
            See when the next groups start and their schedules. Apply online, or ask us a question about any class.
          </p>
        </div>
      </section>

      <section className="container-page py-10">
        {loading && <SkeletonCards count={3} />}
        {error && <ErrorBlock error={error} onRetry={reload} title="Couldn’t load upcoming classes" />}
        {!loading && !error && upcoming.length === 0 && (
          <EmptyBlock title="No upcoming classes announced yet">
            New groups will be announced soon. <Link to="/contact" className="font-semibold text-gold-700 underline">Ask us</Link> about the next start date.
          </EmptyBlock>
        )}
        {upcoming.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((p) => <ProgramCard key={p.id} program={p} />)}
          </div>
        )}
      </section>
    </>
  );
}
