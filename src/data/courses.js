function buildSvgThumbnail(label, bgHex, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">
    <rect width="640" height="360" fill="${bgHex}" />
    <circle cx="560" cy="60" r="110" fill="${accentHex}" fill-opacity="0.25" />
    <circle cx="90" cy="310" r="90" fill="#FFFFFF" fill-opacity="0.08" />
    <rect x="44" y="44" width="128" height="28" rx="14" fill="#FFFFFF" fill-opacity="0.16" />
    <text x="64" y="63" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="13" font-weight="600">EDULEARN</text>
    <text x="44" y="210" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="28" font-weight="700">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_COURSES = [
  {
    id: 'course-react-19',
    title: 'React 19 & Modern Frontend Architecture',
    category: 'Web Development',
    level: 'Intermediate',
    price: 79,
    duration: '14h 20m',
    rating: 4.9,
    reviewsCount: 184,
    enrolledCount: 412,
    completionRate: 84,
    status: 'published',
    instructorId: 'inst-1',
    instructorName: 'Dr. Sarah Jenkins',
    thumbnail: buildSvgThumbnail('React 19 Architecture', '#0F172A', '#4F46E5'),
    description:
      'Master React 19 hooks, context optimization, routing patterns, and scalable folder architecture with production-ready labs.',
    updatedAt: '2026-12-01T10:00:00Z',
    modules: [
      {
        id: 'mod-r1',
        title: 'Module 1: Modern React Foundations',
        lessons: [
          {
            id: 'les-r1-1',
            title: 'React 19 Rendering & Concurrent Features',
            duration: '18:40',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            resourceName: 'React-19-Cheat-Sheet.pdf',
            summary: 'Understand automatic batching, transitions, and clean component boundaries.',
          },
          {
            id: 'les-r1-2',
            title: 'Memoized Context & Custom Hooks',
            duration: '22:15',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            resourceName: 'Context-Patterns-Starter.zip',
            summary: 'Avoid unnecessary re-renders by splitting context providers and memoizing values.',
          },
        ],
      },
      {
        id: 'mod-r2',
        title: 'Module 2: Routing & Testing',
        lessons: [
          {
            id: 'les-r2-1',
            title: 'Role-Based Protected Routes with React Router',
            duration: '19:05',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            resourceName: 'Route-Guard-Guide.pdf',
            summary: 'Implement clean role guards and redirect flows for multi-role SaaS apps.',
          },
        ],
      },
    ],
  },
  {
    id: 'course-tailwind-ui',
    title: 'Design Systems with Tailwind CSS v4',
    category: 'UI/UX Design',
    level: 'Beginner',
    price: 59,
    duration: '9h 45m',
    rating: 4.8,
    reviewsCount: 132,
    enrolledCount: 318,
    completionRate: 79,
    status: 'published',
    instructorId: 'inst-1',
    instructorName: 'Dr. Sarah Jenkins',
    thumbnail: buildSvgThumbnail('Tailwind Design Systems', '#4F46E5', '#7C3AED'),
    description:
      'Build accessible component libraries, centralized design tokens, and responsive SaaS dashboards from scratch.',
    updatedAt: '2026-11-24T14:30:00Z',
    modules: [
      {
        id: 'mod-t1',
        title: 'Module 1: Token Architecture',
        lessons: [
          {
            id: 'les-t1-1',
            title: 'Semantic Color & Typography Scales',
            duration: '16:10',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
            resourceName: 'Design-Tokens-Spec.pdf',
            summary: 'Map brand, surface, text, and status tokens cleanly with @theme.',
          },
          {
            id: 'les-t1-2',
            title: 'Accessible Modals, Focus Rings & Reduced Motion',
            duration: '20:30',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
            resourceName: 'WCAG-Checklist.pdf',
            summary: 'Ensure keyboard navigation and WCAG contrast across every UI component.',
          },
        ],
      },
    ],
  },
  {
    id: 'course-node-express',
    title: 'Node.js, Express & MongoDB Backend APIs',
    category: 'Web Development',
    level: 'Intermediate',
    price: 89,
    duration: '16h 10m',
    rating: 4.7,
    reviewsCount: 96,
    enrolledCount: 265,
    completionRate: 72,
    status: 'published',
    instructorId: 'inst-1',
    instructorName: 'Dr. Sarah Jenkins',
    thumbnail: buildSvgThumbnail('Node & MongoDB APIs', '#1E293B', '#16A34A'),
    description:
      'Design RESTful APIs, JWT role-based authentication, Mongoose schemas, and production error handling.',
    updatedAt: '2026-11-18T09:15:00Z',
    modules: [
      {
        id: 'mod-n1',
        title: 'Module 1: Express Architecture',
        lessons: [
          {
            id: 'les-n1-1',
            title: 'Controllers, Services & Validation Middleware',
            duration: '24:00',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            resourceName: 'Express-Starter-Template.zip',
            summary: 'Separate routing from business logic for maintainable APIs.',
          },
        ],
      },
    ],
  },
  {
    id: 'course-python-data',
    title: 'Applied Data Analytics & Visualization',
    category: 'Data Science',
    level: 'Beginner',
    price: 69,
    duration: '11h 30m',
    rating: 4.8,
    reviewsCount: 74,
    enrolledCount: 198,
    completionRate: 76,
    status: 'published',
    instructorId: 'inst-1',
    instructorName: 'Dr. Sarah Jenkins',
    thumbnail: buildSvgThumbnail('Applied Data Analytics', '#312E81', '#2563EB'),
    description:
      'Turn raw datasets into actionable business charts, cohort metrics, and clear executive dashboards.',
    updatedAt: '2026-11-10T16:45:00Z',
    modules: [
      {
        id: 'mod-d1',
        title: 'Module 1: Exploratory Analysis',
        lessons: [
          {
            id: 'les-d1-1',
            title: 'Cleaning & Aggregating Enrollment Datasets',
            duration: '17:50',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            resourceName: 'Analytics-Workbook.csv',
            summary: 'Prepare clean time-series metrics and retention funnels.',
          },
        ],
      },
    ],
  },
  {
    id: 'course-cloud-devops',
    title: 'Cloud Deployment & CI/CD Pipelines',
    category: 'Cloud & DevOps',
    level: 'Advanced',
    price: 99,
    duration: '12h 50m',
    rating: 4.6,
    reviewsCount: 41,
    enrolledCount: 92,
    completionRate: 64,
    status: 'draft',
    instructorId: 'inst-1',
    instructorName: 'Dr. Sarah Jenkins',
    thumbnail: buildSvgThumbnail('Cloud CI/CD Pipelines', '#0F172A', '#7C3AED'),
    description:
      'Automate testing with Vitest and Playwright, containerize Node services, and ship zero-downtime releases.',
    updatedAt: '2026-12-05T11:20:00Z',
    modules: [
      {
        id: 'mod-c1',
        title: 'Module 1: Automated Quality Gates',
        lessons: [
          {
            id: 'les-c1-1',
            title: 'GitHub Actions for Vite & Playwright',
            duration: '21:10',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            resourceName: 'ci-workflow.yml',
            summary: 'Run unit, component, and E2E suites automatically on every pull request.',
          },
        ],
      },
    ],
  },
];