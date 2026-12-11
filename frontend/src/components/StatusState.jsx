import { RefreshIcon } from './Icons.jsx';

export function Spinner({ className = '' }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink-500">
      <Spinner />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function SkeletonCards({ count = 3 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card animate-pulse p-6">
          <div className="mb-4 h-4 w-24 rounded bg-ink-100" />
          <div className="mb-3 h-6 w-3/4 rounded bg-ink-100" />
          <div className="mb-2 h-3 w-full rounded bg-ink-50" />
          <div className="mb-2 h-3 w-5/6 rounded bg-ink-50" />
          <div className="mt-6 h-9 w-32 rounded-full bg-ink-100" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBlock({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div role="alert" className="card mx-auto max-w-lg border-red-100 p-6 text-center">
      <p className="font-display text-lg font-semibold text-ink-900">{title}</p>
      <p className="mt-1 text-sm text-ink-500">{error?.message || 'Please try again.'}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-ghost mt-4">
          <RefreshIcon width={16} height={16} /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyBlock({ title = 'Nothing here yet', children }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink-200 px-6 py-12 text-center">
      <p className="font-display text-lg font-semibold text-ink-800">{title}</p>
      {children && <div className="mt-1 text-sm text-ink-500">{children}</div>}
    </div>
  );
}
