import { Link } from 'react-router-dom';
import { ArrowRight, CalendarIcon, ClockIcon, UsersIcon } from './Icons.jsx';
import { mediaUrl } from '../utils/media.js';

const STATUS_STYLES = {
  OPEN: { label: 'Enrolling', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  UPCOMING: { label: 'Coming soon', cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
  FULL: { label: 'Fully booked', cls: 'bg-ink-50 text-ink-500 ring-ink-200' },
};

export default function ProgramCard({ program }) {
  const status = STATUS_STYLES[program.status] ?? STATUS_STYLES.OPEN;
  const canEnroll = program.status !== 'FULL';

  return (
    <article className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      {program.imageUrl ? (
        <img src={mediaUrl(program.imageUrl)} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />
      ) : (
        <div className="relative h-2 w-full bg-gradient-to-r from-ink-900 via-ink-700 to-gold-500" aria-hidden />
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gold-100 px-2.5 py-1 text-xs font-bold text-gold-700">{program.category}</span>
          <span className="rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-700">{program.level}</span>
          <span className={`ml-auto rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${status.cls}`}>
            {status.label}
          </span>
        </div>

        <h3 className="text-xl font-semibold text-ink-900">{program.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-500">{program.description}</p>

        <dl className="mt-5 space-y-2 text-sm text-ink-700">
          {program.startDate && (
            <div className="flex items-start gap-2">
              <dt className="sr-only">Starts</dt>
              <span aria-hidden className="mt-0.5 w-[17px] shrink-0 text-center text-xs">🗓️</span>
              <dd className="font-semibold text-ink-900">
                Starts {new Date(program.startDate).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
              </dd>
            </div>
          )}
          {program.schedule && (
            <div className="flex items-start gap-2">
              <dt className="sr-only">Schedule</dt>
              <CalendarIcon width={17} height={17} className="mt-0.5 shrink-0 text-gold-600" />
              <dd>{program.schedule}</dd>
            </div>
          )}
          {program.duration && (
            <div className="flex items-start gap-2">
              <dt className="sr-only">Duration</dt>
              <ClockIcon width={17} height={17} className="mt-0.5 shrink-0 text-gold-600" />
              <dd>{program.duration}</dd>
            </div>
          )}
          {program.ageGroup && (
            <div className="flex items-start gap-2">
              <dt className="sr-only">Age group</dt>
              <UsersIcon width={17} height={17} className="mt-0.5 shrink-0 text-gold-600" />
              <dd>Ages {program.ageGroup}</dd>
            </div>
          )}
        </dl>

        {program.fee && <p className="mt-5 text-sm font-semibold text-ink-900">{program.fee}</p>}

        {/* Apply (Google Form) + Ask a question (Contact form with this course selected) */}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {program.applicationUrl && canEnroll && (
            <a href={program.applicationUrl} target="_blank" rel="noreferrer" className="btn-primary flex-1 whitespace-nowrap">
              Apply now <ArrowRight width={16} height={16} />
            </a>
          )}
          {canEnroll ? (
            <Link
              to={`/contact?program=${encodeURIComponent(program.slug)}`}
              className={`flex-1 whitespace-nowrap ${program.applicationUrl ? 'btn-ghost' : 'btn-dark'}`}
            >
              {program.applicationUrl ? 'Ask a question' : 'Enquire'}
              {!program.applicationUrl && <ArrowRight width={16} height={16} className="transition group-hover:translate-x-0.5" />}
            </Link>
          ) : (
            <Link to={`/contact?program=${encodeURIComponent(program.slug)}`} className="btn-ghost flex-1">Join waitlist</Link>
          )}
        </div>
      </div>
    </article>
  );
}
