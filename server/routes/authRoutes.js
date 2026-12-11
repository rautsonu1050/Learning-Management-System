import express from 'express';
import { authorizeRoles, protect, signToken } from '../middleware/authMiddleware.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { QuizAttempt } from '../models/Quiz.js';
import User from '../models/User.js';

const router = express.Router();

function countLessons(course) {
  return (course?.modules || []).reduce(
    (sum, mod) => sum + (mod.lessons?.length || 0),
    0
  );
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      res.status(409);
      throw new Error('An account with this email already exists.');
    }

    // Public registration is strictly limited to student accounts
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'student',
      title: 'Student',
    });

    const token = signToken(user.id);
    return res.status(201).json({ token, user: user.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password, portal = 'student' } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required.');
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      '+password'
    );
    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    if (portal !== 'instructor' && user.role === 'instructor') {
      res.status(403);
      throw new Error('Instructor login is disabled on the public student portal.');
    }

    if (portal === 'instructor' && user.role !== 'instructor') {
      res.status(403);
      throw new Error('Instructor credentials are required for this portal.');
    }

    const token = signToken(user.id);
    return res.json({ token, user: user.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ user: req.user.toJSON() });
});

router.patch('/me', protect, async (req, res, next) => {
  try {
    const { name, title, bio } = req.body;
    if (name !== undefined) req.user.name = String(name).trim();
    if (title !== undefined) req.user.title = String(title).trim();
    if (bio !== undefined) req.user.bio = String(bio).trim();

    await req.user.save();
    return res.json({ user: req.user.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.get('/students', protect, authorizeRoles('instructor'), async (_req, res, next) => {
  try {
    const [students, enrollments, courses, attempts] = await Promise.all([
      User.find({ role: 'student' }).sort({ createdAt: -1 }),
      Enrollment.find(),
      Course.find(),
      QuizAttempt.find(),
    ]);

    const courseLessonsMap = new Map(
      courses.map((c) => [c.id, countLessons(c)])
    );

    const enriched = students.map((student) => {
      const sJson = student.toJSON();
      const sEnrollments = enrollments.filter(
        (e) => e.studentId.toString() === sJson.id
      );
      const sAttempts = attempts.filter(
        (a) => a.studentId.toString() === sJson.id
      );

      const enrolledCourseIds = sEnrollments.map((e) => e.courseId.toString());
      const completedLessons = sEnrollments.reduce(
        (sum, e) => sum + (e.completedLessonIds?.length || 0),
        0
      );
      const totalLessons = enrolledCourseIds.reduce(
        (sum, cId) => sum + (courseLessonsMap.get(cId) || 0),
        0
      );
      const progress =
        sEnrollments.length > 0
          ? Math.round(
              sEnrollments.reduce((sum, e) => sum + Number(e.progress || 0), 0) /
                sEnrollments.length
            )
          : 0;
      const avgQuizScore =
        sAttempts.length > 0
          ? Math.round(
              sAttempts.reduce((sum, a) => sum + Number(a.percentage || 0), 0) /
                sAttempts.length
            )
          : 0;

      const status =
        sEnrollments.length === 0
          ? 'pending'
          : progress >= 100
            ? 'completed'
            : 'active';

      return {
        ...sJson,
        enrolledCourseIds,
        completedLessons,
        totalLessons,
        progress,
        avgQuizScore,
        status,
      };
    });

    return res.json(enriched);
  } catch (err) {
    return next(err);
  }
});

export default router;