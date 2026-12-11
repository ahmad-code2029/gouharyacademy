import ContentManager from '../../components/admin/ContentManager.jsx';

const fields = [
  { name: 'fullName', label: 'Full name', required: true, placeholder: 'e.g. Sara Ahmed' },
  { name: 'role', label: 'Title / role', placeholder: 'e.g. Head of English' },
  { name: 'subjects', label: 'Subjects taught', type: 'lines', rows: 3, help: 'One subject per line.' },
  { name: 'bio', label: 'Short bio', type: 'textarea', rows: 3 },
  { name: 'qualifications', label: 'Qualifications & experience', type: 'textarea', rows: 2, placeholder: 'e.g. BA English · CELTA · 8 years teaching' },
  { name: 'photoUrl', label: 'Photo', type: 'image', help: 'A square or portrait photo looks best.' },
  { name: 'sortOrder', label: 'Position', type: 'number', default: 0, help: 'Smaller numbers appear first. Use 1, 2, 3… to reorder.' },
  { name: 'isVisible', label: 'Show on the website', type: 'checkbox', default: true },
];

export default function AdminTeachers() {
  return (
    <ContentManager
      resource="teachers"
      title="Teachers"
      itemName="teacher"
      intro="Teacher profiles shown on the About page. Change “Position” to reorder them."
      fields={fields}
      summary={(t) => ({
        title: t.fullName,
        subtitle: [t.role, (t.subjects || []).join(', ')].filter(Boolean).join(' · '),
        image: t.photoUrl,
        badges: [
          { text: `#${t.sortOrder}`, tone: 'gray' },
          !t.isVisible && { text: 'Hidden', tone: 'red' },
        ],
      })}
      viewUrl={(t) => (t.isVisible ? '/about#teachers' : null)}
    />
  );
}
