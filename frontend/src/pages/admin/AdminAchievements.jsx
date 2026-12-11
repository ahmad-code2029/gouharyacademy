import {
  ACHIEVEMENT_CATEGORIES,
  EXTRA_CATEGORY_VALUES,
} from "../../constants/achievementCategories.js";
import ContentManager from "../../components/admin/ContentManager.jsx";

// Category choices come from src/constants/achievementCategories.js
const CATEGORY_OPTIONS = [
  ...ACHIEVEMENT_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
  ...EXTRA_CATEGORY_VALUES.map((v) => ({ value: v, label: v })),
];

const fields = [
  {
    name: "title",
    label: "Title",
    required: true,
    full: true,
    placeholder: "e.g. 145 in Duolingo English Test",
  },
  {
    name: "studentName",
    label: "Student name (first and last)",
    full: true,
    placeholder: "e.g. Ahmad Karimi",
    help: "Leave empty for academy achievements (awards, milestones).",
  },
  { name: "description", label: "Description", type: "textarea", rows: 3 },
  {
    name: "category",
    label: "Category",
    type: "select",
    default: ACHIEVEMENT_CATEGORIES[0].value,
    options: CATEGORY_OPTIONS,
    help: "Decides which section it appears in (IELTS, TOEFL, Duolingo or Scholarships).",
  },
  {
    name: "stat",
    label: "Highlight badge",
    placeholder: "e.g. Band 7.5 · 110 · 145 · Full scholarship",
    help: "The score or result, shown big on the card.",
  },
  {
    name: "date",
    label: "Date",
    type: "date",
    help: "Newest achievements are shown first.",
  },
  {
    name: "imageUrl",
    label: "Picture (optional)",
    type: "image",
    help: "e.g. a score report or certificate. The whole picture is shown — nothing is cut off.",
  },
  { name: "isFeatured", label: "Show on the home page", type: "checkbox" },
  {
    name: "isVisible",
    label: "Show on the website",
    type: "checkbox",
    default: true,
  },
];

const fmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  year: "numeric",
});

export default function AdminAchievements() {
  return (
    <ContentManager
      resource="achievements"
      title="Achievements"
      itemName="achievement"
      intro="Student results, awards and milestones. They appear on the About page; tick “Show on the home page” to feature them there too."
      fields={fields}
      summary={(a) => ({
        title: a.title,
        subtitle: [
          a.studentName,
          a.category,
          a.date && fmt.format(new Date(a.date)),
        ]
          .filter(Boolean)
          .join(" · "),
        image: a.imageUrl,
        badges: [
          a.stat && { text: a.stat, tone: "gold" },
          a.isFeatured && { text: "On home page", tone: "blue" },
          !a.isVisible && { text: "Hidden", tone: "red" },
        ],
      })}
      viewUrl={(a) => (a.isVisible ? "/about#achievements" : null)}
    />
  );
}
