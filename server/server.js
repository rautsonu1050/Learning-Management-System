import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { connectDB } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import User from './models/User.js';
import agentRoutes from './routes/agentRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import enrollmentRoutes from './routes/enrollmentRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import { seedCoursesIfEmpty } from './seedCourses.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = new Set(
  [
    'http://localhost:5173',
    ...(process.env.CLIENT_URL || '').split(',').map((s) => s.trim()),
  ].filter(Boolean)
);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.has(origin) ||
        /^https:\/\/edulearn-.*\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

const healthHandler = (_req, res) => {
  res.json({ status: 'ok', service: 'EduLearn LMS API' });
};

app.get('/', healthHandler);
app.get('/api/health', healthHandler);
app.get('/health', healthHandler);

const routeMounts = [
  ['/auth', authRoutes],
  ['/courses', courseRoutes],
  ['/enrollments', enrollmentRoutes],
  ['/quizzes', quizRoutes],
  ['/assignments', assignmentRoutes],
  ['/messages', messageRoutes],
  ['/notifications', notificationRoutes],
  ['/analytics', analyticsRoutes],
  ['/agent', agentRoutes],
];

routeMounts.forEach(([path, router]) => {
  app.use(`/api${path}`, router);
  app.use(path, router);
});

app.use(notFound);
app.use(errorHandler);

async function seedDemoUsersIfEmpty() {
  const count = await User.countDocuments();
  if (count > 0) return;

  await User.create([
    {
      name: 'Dr. Sarah Jenkins',
      email: 'instructor@edulearn.com',
      password: 'Password@123',
      role: 'instructor',
      title: 'Senior Full-Stack Instructor',
      bio: 'Teaching modern web architecture, React, and scalable cloud systems.',
    },
    {
      name: 'Alex Rivera',
      email: 'student@edulearn.com',
      password: 'Password@123',
      role: 'student',
      title: 'Computer Science Student',
      bio: 'Focused on frontend engineering and full-stack JavaScript.',
    },
  ]);

  console.log('Seeded demo Instructor and Student accounts.');
}

async function startServer() {
  try {
    await connectDB();
    await seedDemoUsersIfEmpty();
    await seedCoursesIfEmpty();
    app.listen(PORT, () => {
      console.log(`EduLearn API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();