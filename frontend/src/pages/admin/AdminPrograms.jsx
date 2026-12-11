import ContentManager from '../../components/admin/ContentManager.jsx';

const STATUS = [
  { value: 'OPEN', label: 'Open — accepting students' },
  { value: 'UPCOMING', label: 'Coming soon' },
  { value: 'FULL', label: 'Full — no seats left' },
  { value: 'ARCHIVED', label: 'Hidden — not shown on the website' },
];

const fields = [
  { name: 'title', label: 'Course name', required: true, full: true, placeholder: 'e.g. IELTS Preparation' },
  { name: 'description', label: 'Description', type: 'textarea', required: true, rows: 4, placeholder: 'What students will learn…' },
  { name: 'category', label: 'Subject / category', required: true, placeholder: 'e.g. Languages', help: 'Courses with the same category are grouped in the filters.' },
  { name: 'level', label: 'Level', required: true, placeholder: 'e.g. Beginner, Grades 7–9' },
  { name: 'schedule', label: 'Schedule', placeholder: 'e.g. Sat & Tue · 5:00–7:00 PM' },
  { name: 'duration', label: 'Duration', placeholder: 'e.g. 12 weeks' },
  { name: 'startDate', label: 'Next start date', type: 'date', help: 'Shown as “Starts …” and lists the course on the Upcoming classes page.' },
  { name: 'applicationUrl', label: 'Application form link (Google Form)', full: true, placeholder: 'https://forms.gle/…', help: 'Students click “Apply now” and fill this form. Answers go to your Google Sheet.' },
  { name: 'ageGroup', label: 'Age group', placeholder: 'e.g. 12–15' },
  { name: 'fee', label: 'Fee', placeholder: 'e.g. 1,500 EGP / month' },
  { name: 'status', label: 'Status', type: 'select', options: STATUS, default: 'OPEN' },
  { name: 'sortOrder', label: 'Position in list', type: 'number', default: 0, help: 'Smaller numbers appear first.' },
  { name: 'imageUrl', label: 'Course picture (optional)', type: 'image', help: 'A wide (landscape) picture looks best.' },
  { name: 'isFeatured', label: 'Show on the home page', type: 'checkbox', help: 'Featured courses appear in “Courses students love”.' },
];

const STATUS_BADGE = {
  OPEN: { text: 'Open', tone: 'green' },
  UPCOMING: { text: 'Coming soon', tone: 'blue' },
  FULL: { text: 'Full', tone: 'gray' },
  ARCHIVED: { text: 'Hidden', tone: 'red' },
};

export default function AdminPrograms() {
  return (
    <ContentManager
      resource="programs"
      title="Courses"
      itemName="course"
      intro="Add, edit or hide the courses shown on the Programs page. Changes appear on the website immediately."
      fields={fields}
      summary={(p) => ({
        title: p.title,
        subtitle: [p.category, p.level, p.schedule].filter(Boolean).join(' · '),
        image: p.imageUrl,
        badges: [
          STATUS_BADGE[p.status],
          p.isFeatured && { text: 'On home page', tone: 'gold' },
          p.startDate && { text: `Starts ${new Date(p.startDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`, tone: 'blue' },
          p.applicationUrl && { text: 'Apply link', tone: 'green' },
          p._count?.inquiries ? { text: `${p._count.inquiries} inquiries`, tone: 'gray' } : null,
        ],
      })}
      viewUrl={(p) => (p.status !== 'ARCHIVED' ? `/programs?q=${encodeURIComponent(p.title)}` : null)}
    />
  );
}
