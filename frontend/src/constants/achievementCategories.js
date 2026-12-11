/**
 * Achievement categories — ONE list used by the admin form and the public pages.
 *
 * To add, rename or reorder a section, edit this list only:
 *   value  → saved in the database (keep it the same once you have achievements in it)
 *   label  → section title shown on the website
 *   short  → tab name on the Home page
 *   id     → link anchor, e.g. /about#ielts
 *   icon   → small emoji in the heading and tab
 *   intro  → one sentence under the section title
 */
export const ACHIEVEMENT_CATEGORIES = [
  { value: 'IELTS Scores', label: 'IELTS Scores', short: 'IELTS', id: 'ielts', icon: '📘', intro: 'Band scores our students achieved in the IELTS exam.' },
  { value: 'TOEFL Scores', label: 'TOEFL Scores', short: 'TOEFL', id: 'toefl', icon: '📗', intro: 'TOEFL iBT results from our exam-preparation students.' },
  { value: 'Duolingo Scores', label: 'Duolingo Scores', short: 'Duolingo', id: 'duolingo', icon: '🦉', intro: 'Duolingo English Test results from our students.' },
  { value: 'Scholarship Recipients', label: 'Our Scholarship Recipients', short: 'Scholarships', id: 'scholarships', icon: '🎓', intro: 'Students who won scholarships to study at universities.' },
];

/** Anything with another category (e.g. "Awards", "Milestones") is shown here. */
export const OTHER_CATEGORY = { value: '__other', label: 'Awards & Milestones', short: 'Other', id: 'other-achievements', icon: '🏆', intro: 'Academy awards and milestones.' };

/** Extra choices offered in the admin form, shown together under "Awards & Milestones". */
export const EXTRA_CATEGORY_VALUES = ['Awards', 'Milestones'];

/** Groups achievements into the sections above (empty sections are left out). */
export function groupAchievements(items = []) {
  const known = new Set(ACHIEVEMENT_CATEGORIES.map((c) => c.value));
  return [...ACHIEVEMENT_CATEGORIES, OTHER_CATEGORY]
    .map((cat) => ({
      ...cat,
      items: items.filter((a) => (cat === OTHER_CATEGORY ? !known.has(a.category) : a.category === cat.value)),
    }))
    .filter((group) => group.items.length > 0);
}
