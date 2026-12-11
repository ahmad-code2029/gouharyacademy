import ContentManager from '../../components/admin/ContentManager.jsx';

const fields = [
  { name: 'title', label: 'Title', required: true, full: true, placeholder: 'e.g. Registration is open for the new term' },
  { name: 'body', label: 'Text', type: 'textarea', required: true, rows: 3 },
  { name: 'imageUrl', label: 'Picture (optional)', type: 'image' },
  { name: 'publishedAt', label: 'Date', type: 'date', help: 'Leave empty to use today.' },
  { name: 'pinned', label: 'Pin to the top', type: 'checkbox', help: 'Pinned announcements always appear first.' },
  { name: 'isPublished', label: 'Show on the website', type: 'checkbox', default: true, help: 'Untick to hide it without deleting.' },
];

const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminAnnouncements() {
  return (
    <ContentManager
      resource="announcements"
      title="Announcements"
      itemName="announcement"
      intro="Short news shown on the home page (the 3 newest, pinned first)."
      fields={fields}
      summary={(a) => ({
        title: a.title,
        subtitle: a.body,
        image: a.imageUrl,
        badges: [
          a.isPublished ? { text: 'Visible', tone: 'green' } : { text: 'Hidden', tone: 'red' },
          a.pinned && { text: 'Pinned', tone: 'gold' },
          a.publishedAt && { text: fmt.format(new Date(a.publishedAt)), tone: 'gray' },
        ],
      })}
    />
  );
}
