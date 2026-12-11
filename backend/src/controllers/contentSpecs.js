/**
 * Which fields the admin forms may send for each content type.
 * Add a field here (and in schema.prisma) to make it editable from /admin.
 */

export const PROGRAM_FIELDS = {
  title: { type: 'string', required: true, max: 150, label: 'Title' },
  slug: { type: 'string', max: 100, label: 'Slug' },
  description: { type: 'text', required: true, max: 5000, label: 'Description' },
  category: { type: 'string', required: true, max: 60, label: 'Category' },
  level: { type: 'string', required: true, max: 60, label: 'Level' },
  schedule: { type: 'string', max: 150, label: 'Schedule' },
  duration: { type: 'string', max: 80, label: 'Duration' },
  startDate: { type: 'date', label: 'Start date' },
  applicationUrl: { type: 'url', max: 600, label: 'Application form link' },
  ageGroup: { type: 'string', max: 60, label: 'Age group' },
  fee: { type: 'string', max: 80, label: 'Fee' },
  imageUrl: { type: 'url', max: 600, label: 'Image' },
  isFeatured: { type: 'boolean', label: 'Featured' },
  status: { type: 'enum', values: ['OPEN', 'UPCOMING', 'FULL', 'ARCHIVED'], default: 'OPEN', label: 'Status' },
  sortOrder: { type: 'int', default: 0, label: 'Order' },
};

export const ARTICLE_FIELDS = {
  title: { type: 'string', required: true, max: 200, label: 'Title' },
  slug: { type: 'string', max: 100, label: 'Slug' },
  excerpt: { type: 'text', max: 400, label: 'Summary' },
  content: { type: 'text', required: true, max: 50000, label: 'Article text' },
  coverImageUrl: { type: 'url', max: 600, label: 'Cover image' },
  videoUrl: { type: 'url', max: 600, label: 'Video link' },
  author: { type: 'string', max: 100, label: 'Author' },
  status: { type: 'enum', values: ['DRAFT', 'PUBLISHED'], default: 'DRAFT', label: 'Status' },
  publishedAt: { type: 'date', label: 'Publish date' },
};

export const ANNOUNCEMENT_FIELDS = {
  title: { type: 'string', required: true, max: 200, label: 'Title' },
  body: { type: 'text', required: true, max: 3000, label: 'Text' },
  imageUrl: { type: 'url', max: 600, label: 'Image' },
  pinned: { type: 'boolean', label: 'Pinned' },
  isPublished: { type: 'boolean', label: 'Published' },
  publishedAt: { type: 'date', label: 'Date' },
};

export const ACADEMY_FIELDS = {
  name: { type: 'string', required: true, max: 120, label: 'Academy name' },
  tagline: { type: 'string', max: 200, label: 'Tagline' },
  overview: { type: 'text', required: true, max: 3000, label: 'Overview' },
  mission: { type: 'text', required: true, max: 2000, label: 'Mission' },
  vision: { type: 'text', max: 2000, label: 'Vision' },
  strengths: { type: 'list', label: 'Strengths' },
  highlights: { type: 'pairs', label: 'Highlights' },
  phone: { type: 'string', max: 40, label: 'Phone' },
  whatsapp: { type: 'string', max: 40, label: 'WhatsApp' },
  email: { type: 'string', max: 160, label: 'Email' },
  address: { type: 'string', max: 300, label: 'Address' },
  officeHours: { type: 'string', max: 150, label: 'Opening hours' },
  mapUrl: { type: 'url', max: 600, label: 'Map link' },
  facebookUrl: { type: 'url', max: 300, label: 'Facebook' },
  instagramUrl: { type: 'url', max: 300, label: 'Instagram' },
  youtubeUrl: { type: 'url', max: 300, label: 'YouTube' },
  logoUrl: { type: 'url', max: 600, label: 'Logo' },
  heroImageUrl: { type: 'url', max: 600, label: 'Hero image' },
};

export const TEACHER_FIELDS = {
  fullName: { type: 'string', required: true, max: 120, label: 'Full name' },
  role: { type: 'string', max: 120, label: 'Title / role' },
  subjects: { type: 'list', label: 'Subjects' },
  bio: { type: 'text', max: 2000, label: 'Bio' },
  qualifications: { type: 'text', max: 1000, label: 'Qualifications' },
  photoUrl: { type: 'url', max: 600, label: 'Photo' },
  sortOrder: { type: 'int', default: 0, label: 'Order' },
  isVisible: { type: 'boolean', default: true, label: 'Visible' },
};

export const ACHIEVEMENT_FIELDS = {
  title: { type: 'string', required: true, max: 200, label: 'Title' },
  studentName: { type: 'string', max: 120, label: 'Student name' },
  description: { type: 'text', max: 2000, label: 'Description' },
  date: { type: 'date', label: 'Date' },
  category: { type: 'string', required: true, max: 60, label: 'Category' },
  stat: { type: 'string', max: 40, label: 'Highlight' },
  imageUrl: { type: 'url', max: 600, label: 'Image' },
  isFeatured: { type: 'boolean', default: false, label: 'Show on home page' },
  isVisible: { type: 'boolean', default: true, label: 'Visible' },
};
