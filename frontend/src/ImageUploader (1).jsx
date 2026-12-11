import { mediaUrl } from '../utils/media.js';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export default function TeacherCard({ teacher }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      {teacher.photoUrl ? (
        <img src={mediaUrl(teacher.photoUrl)} alt={teacher.fullName} loading="lazy" className="aspect-[4/3] w-full object-cover object-top" />
      ) : (
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-ink-900" aria-hidden>
          <div className="absolute -top-8 -right-8 h-32 w-32 rotate-45 rounded-[1.5rem] bg-gold-500/20" />
          <span className="relative font-display text-5xl font-semibold text-gold-300">{initials(teacher.fullName) || '★'}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-semibold text-ink-900">{teacher.fullName}</h3>
        {teacher.role && <p className="mt-0.5 text-sm font-semibold text-gold-700">{teacher.role}</p>}
        {teacher.subjects?.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Subjects">
            {teacher.subjects.map((s) => (
              <li key={s} className="rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-700">{s}</li>
            ))}
          </ul>
        )}
        {teacher.bio && <p className="mt-3 text-sm leading-relaxed text-ink-500">{teacher.bio}</p>}
        {teacher.qualifications && (
          <p className="mt-auto border-t border-ink-100 pt-3 text-xs leading-relaxed text-ink-500">
            <span className="font-semibold text-ink-700">Qualifications: </span>
            {teacher.qualifications}
          </p>
        )}
      </div>
    </article>
  );
}
