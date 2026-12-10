import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import MessageThread from '../models/MessageThread.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'instructor' ? {} : { studentId: req.user._id };
    const threads = await MessageThread.find(filter).sort({ updatedAt: -1 });
    return res.json(threads.map((t) => t.toJSON()));
  } catch (err) {
    return next(err);
  }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const { studentId, courseTitle, text } = req.body;
    if (!text || !courseTitle) {
      res.status(400);
      throw new Error('Course title and message text are required.');
    }

    const isInstructor = req.user.role === 'instructor';
    let targetStudent = req.user;

    if (isInstructor && studentId) {
      targetStudent = await User.findById(studentId);
      if (!targetStudent) {
        res.status(404);
        throw new Error('Student not found.');
      }
    }

    const thread = await MessageThread.create({
      studentId: targetStudent._id,
      studentName: targetStudent.name,
      instructorId: isInstructor ? req.user._id : null,
      courseTitle,
      unreadForInstructor: !isInstructor,
      unreadForStudent: isInstructor,
      messages: [{ sender: req.user.role, text: text.trim() }],
    });

    await Notification.create({
      targetRole: isInstructor ? 'student' : 'instructor',
      recipientId: isInstructor ? targetStudent._id : null,
      title: isInstructor
        ? `Instructor sent you a message about ${courseTitle}`
        : `${targetStudent.name} sent a question in ${courseTitle}`,
      link: isInstructor ? '/student/messages' : '/instructor/messages',
    });

    return res.status(201).json(thread.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.post('/:threadId/reply', protect, async (req, res, next) => {
  try {
    const thread = await MessageThread.findById(req.params.threadId);
    if (!thread) {
      res.status(404);
      throw new Error('Conversation not found.');
    }

    const text = String(req.body.text || '').trim();
    if (!text) {
      res.status(400);
      throw new Error('Message text is required.');
    }

    const isInstructor = req.user.role === 'instructor';
    thread.messages.push({ sender: req.user.role, text });
    thread.unreadForInstructor = !isInstructor;
    thread.unreadForStudent = isInstructor;
    await thread.save();

    await Notification.create({
      targetRole: isInstructor ? 'student' : 'instructor',
      recipientId: isInstructor ? thread.studentId : thread.instructorId,
      title: isInstructor
        ? `New message from Instructor in ${thread.courseTitle}`
        : `New reply from ${req.user.name} in ${thread.courseTitle}`,
      link: isInstructor ? '/student/messages' : '/instructor/messages',
    });

    return res.json(thread.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.patch('/:threadId/read', protect, async (req, res, next) => {
  try {
    const thread = await MessageThread.findById(req.params.threadId);
    if (!thread) {
      res.status(404);
      throw new Error('Conversation not found.');
    }

    if (req.user.role === 'instructor') {
      thread.unreadForInstructor = false;
    } else {
      thread.unreadForStudent = false;
    }

    await thread.save();
    return res.json(thread.toJSON());
  } catch (err) {
    return next(err);
  }
});

export default router;