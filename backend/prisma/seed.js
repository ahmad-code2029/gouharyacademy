/**
 * Gouhary Academy — seed script
 * Run with:  npx prisma db seed   (uses DIRECT_URL automatically via Prisma CLI)
 *
 * ⚠️  Every value marked  // TODO(FB)  is PLACEHOLDER content.
 *     Replace it with the exact text, schedules, prices and contact details
 *     from the Gouhary Academy Facebook page / photo before going live.
 *
 * Safe to run again: it only ADDS missing rows and never overwrites content
 * you edited later in the /admin content manager.
 */
import { PrismaClient, ProgramStatus, InquiryStatus } from '@prisma/client';

const prisma = new PrismaClient();

// -----------------------------------------------------------------------------
// 1) Academy profile
// -----------------------------------------------------------------------------
const academy = {
  id: 1,
  name: 'Gouhary Academy',
  tagline: 'Learn with purpose. Grow with confidence.', // TODO(FB): official slogan
  overview:
    // TODO(FB): replace with the "About" text from the Facebook page
    'Gouhary Academy is a learning centre dedicated to helping students of every age build strong foundations, ' +
    'master new skills and reach their academic goals. Small classes, experienced instructors and a supportive ' +
    'environment make every lesson count.',
  mission:
    // TODO(FB): official mission statement
    'To deliver high-quality, affordable education that inspires curiosity, builds discipline and prepares every ' +
    'student for the next step in their academic and professional journey.',
  vision:
    // TODO(FB): official vision statement
    'To be the most trusted academy in our community for results-driven, student-centred learning.',
  strengths: [
    // TODO(FB): replace with the academy's real selling points
    'Experienced, certified instructors',
    'Small class sizes for personal attention',
    'Regular progress reports for parents',
    'Flexible morning, evening and weekend schedules',
    'Exam-focused practice and mock tests',
    'Modern, comfortable learning space',
  ],
  highlights: [
    // TODO(FB): real numbers
    { label: 'Students taught', value: '500+' },
    { label: 'Programs', value: '6' },
    { label: 'Years of experience', value: '5+' },
    { label: 'Parent satisfaction', value: '98%' },
  ],
  phone: '+00 000 000 0000', // TODO(FB): real phone number
  whatsapp: '+00 000 000 0000', // TODO(FB): WhatsApp number (digits only works best for wa.me links)
  email: 'info@gouharyacademy.example', // TODO(FB): real email
  address: 'Street name, District, City', // TODO(FB): real address
  officeHours: 'Sat – Thu · 10:00 AM – 9:00 PM', // TODO(FB): real opening hours
  mapUrl: null, // TODO(FB): Google Maps share link
  facebookUrl: 'https://www.facebook.com/', // TODO(FB): official page URL
  instagramUrl: null,
  youtubeUrl: null,
  logoUrl: null, // TODO(FB): upload the logo to /frontend/public and set e.g. "/logo.png"
  heroImageUrl: null, // TODO(FB): hero photo from the Facebook post, e.g. "/hero.jpg"
};

// -----------------------------------------------------------------------------
// 2) Programs / courses — TODO(FB): replace with the real course list
// -----------------------------------------------------------------------------
const programs = [
  {
    slug: 'english-language-foundations',
    title: 'English Language Foundations',
    description:
      'Grammar, vocabulary, reading and conversation practice in small groups, built for learners who want ' +
      'confident everyday and academic English.',
    category: 'Languages',
    level: 'Beginner',
    schedule: 'Sun & Tue · 5:00 – 6:30 PM',
    duration: '12 weeks',
    ageGroup: '10+',
    fee: 'Contact us',
    isFeatured: true,
    status: ProgramStatus.OPEN,
    sortOrder: 1,
  },
  {
    slug: 'ielts-preparation',
    title: 'IELTS Preparation',
    description:
      'Targeted strategies for Listening, Reading, Writing and Speaking with weekly full mock tests and ' +
      'personalised feedback on your writing tasks.',
    category: 'Exam Prep',
    level: 'Intermediate',
    schedule: 'Sat & Mon · 7:00 – 9:00 PM',
    duration: '8 weeks',
    ageGroup: '16+',
    fee: 'Contact us',
    isFeatured: true,
    status: ProgramStatus.OPEN,
    sortOrder: 2,
  },
  {
    slug: 'mathematics-secondary',
    title: 'Mathematics — Secondary School',
    description:
      'Algebra, geometry and problem-solving aligned with the school curriculum, with homework support and ' +
      'regular quizzes to track progress.',
    category: 'Mathematics',
    level: 'Grades 7–9',
    schedule: 'Mon & Wed · 4:00 – 5:30 PM',
    duration: 'Full term',
    ageGroup: '12–15',
    fee: 'Contact us',
    isFeatured: true,
    status: ProgramStatus.OPEN,
    sortOrder: 3,
  },
  {
    slug: 'physics-chemistry-high-school',
    title: 'Physics & Chemistry — High School',
    description:
      'Concept-first science lessons with worked examples, lab-style demonstrations and past-paper practice ' +
      'for final exams.',
    category: 'Sciences',
    level: 'Grades 10–12',
    schedule: 'Tue & Thu · 6:00 – 8:00 PM',
    duration: 'Full term',
    ageGroup: '15–18',
    fee: 'Contact us',
    isFeatured: false,
    status: ProgramStatus.OPEN,
    sortOrder: 4,
  },
  {
    slug: 'kids-coding-club',
    title: 'Kids Coding Club',
    description:
      'A playful introduction to programming with Scratch and simple Python projects — logic, creativity and ' +
      'teamwork for young learners.',
    category: 'Technology',
    level: 'Beginner',
    schedule: 'Fridays · 11:00 AM – 1:00 PM',
    duration: '10 weeks',
    ageGroup: '8–13',
    fee: 'Contact us',
    isFeatured: false,
    status: ProgramStatus.UPCOMING,
    sortOrder: 5,
  },
  {
    slug: 'arabic-reading-writing',
    title: 'Arabic Reading & Writing',
    description:
      'Structured lessons in reading fluency, handwriting and composition for children and adults at every level.',
    category: 'Languages',
    level: 'All levels',
    schedule: 'Sat · 10:00 AM – 12:00 PM',
    duration: '12 weeks',
    ageGroup: 'All ages',
    fee: 'Contact us',
    isFeatured: false,
    status: ProgramStatus.OPEN,
    sortOrder: 6,
  },
];

// -----------------------------------------------------------------------------
// 3) Announcements — TODO(FB): copy recent posts from the Facebook page
// -----------------------------------------------------------------------------
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const announcements = [
  {
    title: 'Registration is now open for the new term',
    body: 'Seats are limited in every group. Send us an inquiry or visit the academy to reserve your place.',
    pinned: true,
    publishedAt: daysAgo(1),
  },
  {
    title: 'Free placement test every Saturday',
    body: 'Not sure which level fits you? Book a free 20-minute placement test with one of our instructors.',
    pinned: false,
    publishedAt: daysAgo(6),
  },
  {
    title: 'IELTS mock exam day',
    body: 'Join our full-length mock exam under real test conditions and receive a detailed band-score report.',
    pinned: false,
    publishedAt: daysAgo(12),
  },
];

// -----------------------------------------------------------------------------
// 4) Sample inquiries (for testing the /admin dashboard — safe to delete)
// -----------------------------------------------------------------------------
const sampleInquiries = [
  {
    fullName: 'Sample Student One',
    email: 'student.one@example.com',
    phone: '+00 111 111 1111',
    programSlug: 'ielts-preparation',
    message: 'Hi, I would like to know the start date of the next IELTS group. (sample inquiry)',
    status: InquiryStatus.NEW,
    createdAt: daysAgo(0),
  },
  {
    fullName: 'Sample Parent Two',
    email: 'parent.two@example.com',
    phone: '+00 222 222 2222',
    programSlug: 'mathematics-secondary',
    message: 'My son is in grade 8 and needs help with algebra. Are there seats available? (sample inquiry)',
    status: InquiryStatus.CONTACTED,
    createdAt: daysAgo(2),
  },
  {
    fullName: 'Sample Learner Three',
    email: 'learner.three@example.com',
    phone: null,
    programSlug: 'english-language-foundations',
    message: 'Enrolled after the placement test. (sample inquiry)',
    status: InquiryStatus.ENROLLED,
    createdAt: daysAgo(5),
  },
];

// -----------------------------------------------------------------------------
// 5) Sample articles — edit or delete them in /admin → Articles
// -----------------------------------------------------------------------------
const articles = [
  {
    slug: 'how-to-prepare-for-ielts-in-8-weeks',
    title: 'How to prepare for IELTS in 8 weeks',
    excerpt: 'A simple weekly plan our instructors recommend for students aiming for band 6.5 and above.',
    author: 'Gouhary Academy',
    status: 'PUBLISHED',
    publishedAt: daysAgo(3),
    content: [
      'Preparing for IELTS does not have to be stressful. With a clear plan and steady practice, eight weeks is enough for most students to make real progress.',
      '## Weeks 1–2: Know the test',
      'Take one full practice test to find your starting band.',
      '- Learn the format of all four sections',
      '- Note which question types cost you the most marks',
      '## Weeks 3–6: Practise every day',
      'Spend at least one hour a day on your weakest skill, and write one Task 2 essay every week for feedback.',
      '## Weeks 7–8: Mock exams',
      'Sit a full timed mock exam every weekend so test day feels familiar.',
      '**Tip:** sleep well the night before — it matters more than one extra hour of study.',
    ].join('\n\n'),
  },
  {
    slug: 'welcome-to-our-new-blog',
    title: 'Welcome to the Gouhary Academy blog',
    excerpt: 'Study tips, student stories and academy news — all in one place.',
    author: 'Gouhary Academy',
    status: 'DRAFT',
    publishedAt: null,
    content: 'This is a draft article. Open /admin → Articles to edit it, then set the status to Published.',
  },
];

// -----------------------------------------------------------------------------
// 6) Teachers — TODO(FB): replace with the real team in /admin → Teachers
// -----------------------------------------------------------------------------
const teachers = [
  {
    fullName: 'Sample Teacher — English',
    role: 'Head of English',
    subjects: ['General English', 'IELTS'],
    bio: 'Helps students speak and write with confidence through practical, conversation-based lessons.',
    qualifications: 'BA in English Literature · CELTA certified · 8 years of teaching',
    sortOrder: 1,
  },
  {
    fullName: 'Sample Teacher — Mathematics',
    role: 'Mathematics Instructor',
    subjects: ['Algebra', 'Geometry'],
    bio: 'Breaks difficult topics into simple steps and makes sure every student understands the “why”.',
    qualifications: 'BSc in Mathematics · 6 years of teaching',
    sortOrder: 2,
  },
  {
    fullName: 'Sample Teacher — Sciences',
    role: 'Physics & Chemistry Instructor',
    subjects: ['Physics', 'Chemistry'],
    bio: 'Brings science to life with demonstrations and plenty of exam practice.',
    qualifications: 'MSc in Physics · 5 years of teaching',
    sortOrder: 3,
  },
];

// -----------------------------------------------------------------------------
// 7) Achievements — TODO(FB): replace with real results in /admin → Achievements
// -----------------------------------------------------------------------------
const achievements = [
  {
    title: 'Students reached IELTS band 7+',
    description: 'Several students in our spring IELTS group achieved band 7.0 or higher.',
    category: 'Student Results',
    stat: 'Band 7+',
    date: daysAgo(60),
    isFeatured: true,
  },
  {
    title: '500 students taught',
    description: 'We celebrated our 500th student since opening the academy.',
    category: 'Milestones',
    stat: '500+',
    date: daysAgo(120),
    isFeatured: true,
  },
  {
    title: 'Top results in final exams',
    description: 'Our secondary-school students achieved excellent results in this year’s final exams.',
    category: 'Student Results',
    stat: '95% pass',
    date: daysAgo(180),
    isFeatured: true,
  },
];

async function main() {
  console.log('🌱 Seeding Gouhary Academy database…');

  // `update: {}` → never overwrite changes made later in /admin
  await prisma.academyInfo.upsert({
    where: { id: 1 },
    update: {},
    create: academy,
  });
  console.log('  ✓ academy info (created if missing)');

  const programIdsBySlug = {};
  for (const p of programs) {
    const saved = await prisma.program.upsert({
      where: { slug: p.slug },
      update: {}, // never overwrite edits made in /admin
      create: p,
    });
    programIdsBySlug[saved.slug] = { id: saved.id, title: saved.title };
  }
  console.log(`  ✓ ${programs.length} programs`);

  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({ data: announcements });
    console.log(`  ✓ ${announcements.length} announcements`);
  } else {
    console.log('  • announcements already present — skipped');
  }

  if ((await prisma.inquiry.count()) === 0) {
    for (const { programSlug, ...rest } of sampleInquiries) {
      const program = programIdsBySlug[programSlug];
      await prisma.inquiry.create({
        data: {
          ...rest,
          programId: program?.id ?? null,
          programInterest: program?.title ?? null,
        },
      });
    }
    console.log(`  ✓ ${sampleInquiries.length} sample inquiries`);
  } else {
    console.log('  • inquiries already present — skipped');
  }

  if ((await prisma.article.count()) === 0) {
    await prisma.article.createMany({ data: articles });
    console.log(`  ✓ ${articles.length} sample articles`);
  } else {
    console.log('  • articles already present — skipped');
  }

  if ((await prisma.teacher.count()) === 0) {
    await prisma.teacher.createMany({ data: teachers });
    console.log(`  ✓ ${teachers.length} sample teachers`);
  } else {
    console.log('  • teachers already present — skipped');
  }

  if ((await prisma.achievement.count()) === 0) {
    await prisma.achievement.createMany({ data: achievements });
    console.log(`  ✓ ${achievements.length} sample achievements`);
  } else {
    console.log('  • achievements already present — skipped');
  }

  // Managers are NOT seeded on purpose — the Super Admin adds them in /admin → Managers.

  console.log('✅ Seed complete');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
