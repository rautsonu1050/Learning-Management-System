export const coursesData = [
  {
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
    thumbnail:
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
    description:
      'Master React 19 hooks, context optimization, routing patterns, and scalable folder architecture with production-ready labs.',
    modules: [
      {
        title: 'Module 1: Modern React Foundations',
        lessons: [
          {
            title: 'React 19 Rendering & Concurrent Features',
            duration: '18:40',
            videoUrl:
              'https://youtu.be/YoleJYqC5kg',
            resourceName: 'React-19-Cheat-Sheet.pdf',
            summary:
              'Understand automatic batching, transitions, and clean component boundaries.',
          },
          {
            title: 'Memoized Context & Custom Hooks',
            duration: '22:15',
            videoUrl:
              'https://youtu.be/CgkZ7MvWUAA',
            resourceName: 'Context-Patterns-Starter.zip',
            summary:
              'Avoid unnecessary re-renders by splitting context providers and memoizing values.',
          },
        ],
      },
      {
        title: 'Module 2: Routing & Testing',
        lessons: [
          {
            title: 'Role-Based Protected Routes with React Router',
            duration: '19:05',
            videoUrl:
              'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            resourceName: 'Route-Guard-Guide.pdf',
            summary:
              'Implement clean role guards and redirect flows for multi-role SaaS apps.',
          },
        ],
      },
    ],
  },
  {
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
    thumbnail:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    description:
      'Build accessible component libraries, centralized design tokens, and responsive SaaS dashboards from scratch.',
    modules: [
      {
        title: 'Module 1: Token Architecture',
        lessons: [
          {
            title: 'Semantic Color & Typography Scales',
            duration: '16:10',
            videoUrl:
              'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
            resourceName: 'Design-Tokens-Spec.pdf',
            summary:
              'Map brand, surface, text, and status tokens cleanly with @theme.',
          },
          {
            title: 'Accessible Modals, Focus Rings & Reduced Motion',
            duration: '20:30',
            videoUrl:
              'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
            resourceName: 'WCAG-Checklist.pdf',
            summary:
              'Ensure keyboard navigation and WCAG contrast across every UI component.',
          },
        ],
      },
    ],
  },
  {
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
    thumbnail:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    description:
      'Design RESTful APIs, JWT role-based authentication, Mongoose schemas, and production error handling.',
    modules: [
      {
        title: 'Module 1: Express Architecture',
        lessons: [
          {
            title: 'Controllers, Services & Validation Middleware',
            duration: '24:00',
            videoUrl:
              'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            resourceName: 'Express-Starter-Template.zip',
            summary:
              'Separate routing from business logic for maintainable APIs.',
          },
        ],
      },
    ],
  },
  {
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
    thumbnail:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    description:
      'Turn raw datasets into actionable business charts, cohort metrics, and clear executive dashboards.',
    modules: [
      {
        title: 'Module 1: Exploratory Analysis',
        lessons: [
          {
            title: 'Cleaning & Aggregating Enrollment Datasets',
            duration: '17:50',
            videoUrl:
              'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            resourceName: 'Analytics-Workbook.csv',
            summary: 'Prepare clean time-series metrics and retention funnels.',
          },
        ],
      },
    ],
  },
  {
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
    thumbnail:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    description:
      'Automate testing with Vitest and Playwright, containerize Node services, and ship zero-downtime releases.',
    modules: [
      {
        title: 'Module 1: Automated Quality Gates',
        lessons: [
          {
            title: 'GitHub Actions for Vite & Playwright',
            duration: '21:10',
            videoUrl:
              'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            resourceName: 'ci-workflow.yml',
            summary:
              'Run unit, component, and E2E suites automatically on every pull request.',
          },
        ],
      },
    ],
  },
];