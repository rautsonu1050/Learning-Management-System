import express from 'express';
import { authorizeRoles, protect, signToken } from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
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

    const validRole = role === 'instructor' ? 'instructor' : 'student';
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: validRole,
      title: validRole === 'instructor' ? 'Course Instructor' : 'Student',
    });

    const token = signToken(user.id);
    return res.status(201).json({ token, user: user.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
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
    const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });
    return res.json(students.map((s) => s.toJSON()));
  } catch (err) {
    return next(err);
  }
});

export default router;