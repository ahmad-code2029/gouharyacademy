/**
 * Visible marker for sections whose content must be replaced with the
 * real details from the Gouhary Academy Facebook page / photo.
 * Hide all markers by setting VITE_SHOW_CONTENT_MARKERS=false.
 */
const SHOW = import.meta.env.VITE_SHOW_CONTENT_MARKERS !== 'false';

export default function ContentMarker({ children = 'Replace with details from the Facebook page', className = '' }) {
  if (!SHOW) return null;
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-md border border-dashed border-gold-500 bg-gold-100/80 px-2 py-0.5 text-[11px] font-semibold text-gold-700 ${className}`}
      title="Placeholder content — edit backend/prisma/seed.js (look for TODO(FB))"
    >
      <span aria-hidden>📌</span>
      <span className="truncate">{children}</span>
    </span>
  );
}
