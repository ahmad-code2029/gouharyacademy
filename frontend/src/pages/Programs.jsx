import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getPrograms } from '../services/api.js';
import ProgramCard from '../components/ProgramCard.jsx';
import ContentMarker from '../components/ContentMarker.jsx';
import { EmptyBlock, ErrorBlock, SkeletonCards } from '../components/StatusState.jsx';
import { SearchIcon } from '../components/Icons.jsx';

export default function Programs() {
  useDocumentTitle('Programs');
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const level = params.get('level') || '';
  const [search, setSearch] = useState(params.get('q') || '');
  const [q, setQ] = useState(search);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Keep URL in sync so filters are shareable
  useEffect(() => {
    const next = new URLSearchParams();
    if (category) next.set('category', category);
    if (level) next.set('level', level);
    if (q) next.set('q', q);
    setParams(next, { replace: true });
  }, [category, level, q, setParams]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const { data, loading, error, reload } = useApi(
    (opts) => getPrograms({ category, level, q }, opts),
    [category, level, q],
  );

  // Facets come from the API; remember the last non-empty set so chips don't flicker
  const [facets, setFacets] = useState({ categories: [], levels: [] });
  useEffect(() => {
    if (data?.filters) setFacets(data.filters);
  }, [data]);

  const programs = useMemo(() => data?.data ?? [], [data]);
  const hasFilters = category || level || q;

  const chip = (active) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
      active ? 'bg-ink-900 text-white ring-ink-900' : 'bg-white text-ink-700 ring-ink-200 hover:ring-ink-300'
    }`;

  return (
    <>
      <section className="border-b border-ink-100 bg-white">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow mb-2">Programs &amp; courses</p>
          <h1 className="text-display font-semibold">Find the right program</h1>
          <p className="mt-3 max-w-2xl text-lead text-ink-500">
            Browse every course we offer — filter by subject or level, then send an inquiry in one click.
          </p>
          <ContentMarker className="mt-4">Course list, schedules &amp; fees from Facebook</ContentMarker>
        </div>
      </section>

      <section className="container-page py-10">
        {/* Filters */}
        <div className="mb-8 space-y-4">
          <label className="relative block max-w-md">
            <span className="sr-only">Search programs</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-300" />
            <input
              type="search"
              className="input pl-11"
              placeholder="Search programs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by category">
            <button type="button" className={chip(!category)} onClick={() => setFilter('category', '')}>
              All subjects
            </button>
            {facets.categories.map((c) => (
              <button key={c} type="button" className={chip(category === c)} onClick={() => setFilter('category', c)} aria-pressed={category === c}>
                {c}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="level" className="text-sm font-semibold text-ink-700">Level</label>
            <select
              id="level"
              className="input w-auto min-w-44 py-2"
              value={level}
              onChange={(e) => setFilter('level', e.target.value)}
            >
              <option value="">All levels</option>
              {facets.levels.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            {hasFilters && (
              <button
                type="button"
                className="text-sm font-semibold text-gold-700 underline underline-offset-4 hover:text-gold-600"
                onClick={() => {
                  setSearch('');
                  setQ('');
                  setParams({}, { replace: true });
                }}
              >
                Clear filters
              </button>
            )}
            {!loading && data && (
              <span className="ml-auto text-sm text-ink-500" aria-live="polite">
                {programs.length} program{programs.length === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>

        {loading && <SkeletonCards count={6} />}
        {error && <ErrorBlock error={error} onRetry={reload} title="Couldn't load programs" />}
        {!loading && !error && programs.length === 0 && (
          <EmptyBlock title="No programs match your filters">Try a different subject or clear the filters.</EmptyBlock>
        )}
        {!loading && programs.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p) => (
              <ProgramCard key={p.id} program={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
