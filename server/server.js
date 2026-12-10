import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { connectDB } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import User from './models/User.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import enrollmentRoutes from './routes/enrollmentRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import quizRoutes from './routes/quizRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'EduLearn LMS API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);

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
    app.listen(PORT, () => {
      console.log(`EduLearn API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();