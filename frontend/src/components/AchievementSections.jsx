import { useState } from "react";
import { Link } from "react-router-dom";
import AchievementCard from "./AchievementCard.jsx";
import { groupAchievements } from "../constants/achievementCategories.js";

/**
 * About page: one section per category (IELTS, TOEFL, Duolingo, Scholarships…),
 * each with its own heading and link anchor (/about#ielts).
 */
export function AchievementSections({ items, dark = false }) {
  const groups = groupAchievements(items);
  return (
    <div className="space-y-14">
      {groups.map((g) => (
        <section
          key={g.id}
          id={g.id}
          className="scroll-mt-24"
          aria-labelledby={`${g.id}-title`}
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3
                id={`${g.id}-title`}
                className={`flex items-center gap-2 text-2xl font-semibold sm:text-3xl ${dark ? "text-white" : "text-ink-900"}`}
              >
                {g.label}
              </h3>
              <p
                className={`mt-1 text-sm ${dark ? "text-ink-200" : "text-ink-500"}`}
              >
                {g.intro}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${dark ? "bg-white/10 text-white" : "bg-ink-50 text-ink-700"}`}
            >
              {g.items.length} {g.items.length === 1 ? "result" : "results"}
            </span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((a) => (
              <AchievementCard key={a.id} achievement={a} dark={dark} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/**
 * Home page: tabs (IELTS · TOEFL · Duolingo · Scholarships) showing a few
 * achievements each, with a link to the full section on the About page.
 */
export function AchievementTabs({ items, perTab = 3 }) {
  const groups = groupAchievements(items);
  const [active, setActive] = useState(null);
  if (!groups.length) return null;
  const current = groups.find((g) => g.id === active) || groups[0];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Achievement categories"
        className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {groups.map((g) => {
          const selected = g.id === current.id;
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              id={`tab-${g.id}`}
              aria-selected={selected}
              aria-controls={`panel-${g.id}`}
              onClick={() => setActive(g.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
                selected
                  ? "bg-ink-900 text-white ring-ink-900"
                  : "bg-white text-ink-700 ring-ink-200 hover:ring-ink-300"
              }`}
            >
              {g.short}
              <span
                className={`rounded-full px-1.5 text-xs ${selected ? "bg-white/20" : "bg-ink-50 text-ink-500"}`}
              >
                {g.items.length}
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${current.id}`}
        aria-labelledby={`tab-${current.id}`}
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {current.items.slice(0, perTab).map((a) => (
            <AchievementCard key={a.id} achievement={a} />
          ))}
        </div>
        {current.items.length > perTab && (
          <p className="mt-5 text-center">
            <Link
              to={`/about#${current.id}`}
              className="text-sm font-semibold text-gold-700 underline underline-offset-4 hover:text-gold-600"
            >
              See all {current.items.length} {current.label} →
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
