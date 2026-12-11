import ContentManager from '../../components/admin/ContentManager.jsx';

const CATEGORIES = ['Student Results', 'Awards', 'Milestones', 'Events'];

const fields = [
  { name: 'title', label: 'Title', required: true, full: true, placeholder: 'e.g. 12 students scored IELTS band 7+' },
  { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
  {
    name: 'category',
    label: 'Category',
    type: 'select',
    default: 'Student Results',
    options: CATEGORIES.map((c) => ({ value: c, label: c })),
  },
  { name: 'stat', label: 'Highlight badge', placeholder: 'e.g. Band 8.0, 1st place, 100%', help: 'A short number or label shown big on the card.' },
  { name: 'date', label: 'Date', type: 'date', help: 'Newest achievements are shown first.' },
  { name: 'imageUrl', label: 'Picture (optional)', type: 'image' },
  { name: 'isFeatured', label: 'Show on the home page', type: 'checkbox' },
  { name: 'isVisible', label: 'Show on the website', type: 'checkbox', default: true },
];

const fmt = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' });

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
        subtitle: [a.category, a.date && fmt.format(new Date(a.date))].filter(Boolean).join(' · '),
        image: a.imageUrl,
        badges: [
          a.stat && { text: a.stat, tone: 'gold' },
          a.isFeatured && { text: 'On home page', tone: 'blue' },
          !a.isVisible && { text: 'Hidden', tone: 'red' },
        ],
      })}
      viewUrl={(a) => (a.isVisible ? '/about#achievements' : null)}
    />
  );
}
