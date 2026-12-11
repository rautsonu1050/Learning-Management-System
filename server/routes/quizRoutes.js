import express from 'express';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import Notification from '../models/Notification.js';
import Quiz, { QuizAttempt } from '../models/Quiz.js';

const router = express.Router();

router.get('/', protect, async (_req, res, next) => {
  try {
    const quizzes = await Quiz.find().sort({ createdAt: -1 });
    return res.json(quizzes.map((q) => q.toJSON()));
  } catch (err) {
    return next(err);
  }
});

router.get('/course/:courseId', protect, async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ courseId: req.params.courseId }).sort({
      createdAt: -1,
    });
    return res.json(quiz ? quiz.toJSON() : null);
  } catch (err) {
    return next(err);
  }
});

router.get('/attempts/my', protect, async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ studentId: req.user._id }).sort({
      submittedAt: -1,
    });
    return res.json(attempts.map((a) => a.toJSON()));
  } catch (err) {
    return next(err);
  }
});

router.get('/attempts/:attemptId', protect, async (req, res, next) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.attemptId);
    if (!attempt) {
      res.status(404);
      throw new Error('Quiz result not found.');
    }
    return res.json(attempt.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found.');
    }
    return res.json(quiz.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.post('/', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    const quiz = await Quiz.create({
      ...req.body,
      instructorId: req.user._id,
    });

    await Notification.create({
      targetRole: 'student',
      title: `New quiz published: ${quiz.title}`,
      link: '/student/quizzes',
    });

    return res.status(201).json(quiz.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found.');
    }

    const { courseId, title, passingScore, timeLimitMinutes, questions } = req.body;
    if (courseId !== undefined) quiz.courseId = courseId;
    if (title !== undefined) quiz.title = title;
    if (passingScore !== undefined) quiz.passingScore = Number(passingScore);
    if (timeLimitMinutes !== undefined) quiz.timeLimitMinutes = Number(timeLimitMinutes);
    if (Array.isArray(questions)) quiz.questions = questions;

    await quiz.save();

    await Notification.create({
      targetRole: 'student',
      title: `Quiz updated: ${quiz.title}`,
      link: '/student/quizzes',
    });

    return res.json(quiz.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    await Quiz.findByIdAndDelete(req.params.id);
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/submit', protect, async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found.');
    }

    const answers = req.body.answers || {};
    let correctCount = 0;

    const breakdown = quiz.questions.map((q) => {
      const qId = q.id;
      const selectedIndex =
        answers[qId] !== undefined ? Number(answers[qId]) : null;
      const isCorrect = selectedIndex === Number(q.correctIndex);
      if (isCorrect) correctCount += 1;

      return {
        questionId: qId,
        prompt: q.prompt,
        options: q.options,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation || '',
      };
    });

    const totalQuestions = quiz.questions.length;
    const percentage =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    const attempt = await QuizAttempt.create({
      quizId: quiz._id,
      quizTitle: quiz.title,
      courseId: quiz.courseId,
      studentId: req.user._id,
      studentName: req.user.name,
      correctCount,
      totalQuestions,
      percentage,
      passed,
      breakdown,
    });

    return res.status(201).json(attempt.toJSON());
  } catch (err) {
    return next(err);
  }
});

export default router;