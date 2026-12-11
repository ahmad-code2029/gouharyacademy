import ContentManager from '../../components/admin/ContentManager.jsx';

const fields = [
  { name: 'title', label: 'Title', required: true, full: true, placeholder: 'e.g. 5 tips to improve your English speaking' },
  { name: 'excerpt', label: 'Short summary', type: 'textarea', rows: 2, help: 'One or two sentences shown on the Articles list.' },
  {
    name: 'content',
    label: 'Article text',
    type: 'content',
    required: true,
    help: 'Leave an empty line between paragraphs. Use the + buttons to add headings, lists, pictures or a YouTube video. Click “Preview” to see how it will look.',
  },
  { name: 'coverImageUrl', label: 'Cover picture', type: 'image', help: 'Shown at the top of the article and on the list.' },
  { name: 'videoUrl', label: 'Video (optional)', type: 'video', help: 'YouTube or Vimeo link, or an .mp4 file. Shown under the cover picture.' },
  { name: 'author', label: 'Author', placeholder: 'e.g. Gouhary Academy' },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    default: 'DRAFT',
    options: [
      { value: 'DRAFT', label: 'Draft — only you can see it' },
      { value: 'PUBLISHED', label: 'Published — visible on the website' },
    ],
  },
  { name: 'publishedAt', label: 'Publish date', type: 'date', help: 'Leave empty to use today when you publish.' },
];

const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminArticles() {
  return (
    <ContentManager
      resource="articles"
      title="Articles"
      itemName="article"
      intro="Write news, study tips or student stories. Save as Draft while you work, then switch to Published."
      fields={fields}
      summary={(a) => ({
        title: a.title,
        subtitle: a.excerpt || '',
        image: a.coverImageUrl,
        badges: [
          a.status === 'PUBLISHED' ? { text: 'Published', tone: 'green' } : { text: 'Draft', tone: 'gray' },
          a.publishedAt && { text: fmt.format(new Date(a.publishedAt)), tone: 'gray' },
          a.videoUrl && { text: 'Video', tone: 'blue' },
        ],
      })}
      viewUrl={(a) => (a.status === 'PUBLISHED' ? `/articles/${a.slug}` : null)}
    />
  );
}
