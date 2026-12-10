import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Notification from '../models/Notification.js';

const router = express.Router();

function countLessons(course) {
  return (course?.modules || []).reduce(
    (sum, mod) => sum + (mod.lessons?.length || 0),
    0
  );
}

router.get('/my', protect, async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.user._id }).sort({
      enrolledAt: -1,
    });
    return res.json(enrollments.map((e) => e.toJSON()));
  } catch (err) {
    return next(err);
  }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404);
      throw new Error('Course not found.');
    }

    const existing = await Enrollment.findOne({
      studentId: req.user._id,
      courseId: course._id,
    });
    if (existing) {
      return res.json(existing.toJSON());
    }

    const enrollment = await Enrollment.create({
      studentId: req.user._id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      courseId: course._id,
      courseTitle: course.title,
      amount: Number(course.price || 0),
      status: 'active',
    });

    course.enrolledCount += 1;
    await course.save();

    await Notification.create({
      targetRole: 'instructor',
      recipientId: course.instructorId,
      title: `${req.user.name} enrolled in ${course.title}`,
      link: '/instructor/students',
    });

    return res.status(201).json(enrollment.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.patch('/:courseId/lessons/:lessonId', protect, async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.params;
    const [enrollment, course] = await Promise.all([
      Enrollment.findOne({ studentId: req.user._id, courseId }),
      Course.findById(courseId),
    ]);

    if (!enrollment || !course) {
      res.status(404);
      throw new Error('Enrollment or course not found.');
    }

    const exists = enrollment.completedLessonIds.includes(lessonId);
    enrollment.completedLessonIds = exists
      ? enrollment.completedLessonIds.filter((id) => id !== lessonId)
      : [...enrollment.completedLessonIds, lessonId];

    const total = countLessons(course);
    enrollment.progress =
      total > 0 ? Math.round((enrollment.completedLessonIds.length / total) * 100) : 0;
    enrollment.status = enrollment.progress >= 100 ? 'completed' : 'active';

    await enrollment.save();

    return res.json({
      completedLessonIds: enrollment.completedLessonIds,
      progress: enrollment.progress,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;