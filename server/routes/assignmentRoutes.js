import express from 'express';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import Assignment from '../models/Assignment.js';
import Notification from '../models/Notification.js';

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'instructor'
        ? {}
        : {
            $or: [
              { studentId: req.user._id },
              { studentId: null },
            ],
          };

    const list = await Assignment.find(filter).sort({ submittedAt: -1 });
    return res.json(list.map((item) => item.toJSON()));
  } catch (err) {
    return next(err);
  }
});

router.post('/', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    const assignment = await Assignment.create({
      title: req.body.title,
      courseTitle: req.body.courseTitle,
      courseId: req.body.courseId || null,
      instructorId: req.user._id,
      artifactName: req.body.artifactName || 'assignment-brief.pdf',
      status: 'pending',
    });

    await Notification.create({
      targetRole: 'student',
      title: `New assignment posted: ${assignment.title}`,
      link: '/student/assignments',
    });

    return res.status(201).json(assignment.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found.');
    }

    const { title, courseTitle, courseId, artifactName } = req.body;
    if (title !== undefined) assignment.title = title;
    if (courseTitle !== undefined) assignment.courseTitle = courseTitle;
    if (courseId !== undefined) assignment.courseId = courseId || null;
    if (artifactName !== undefined) assignment.artifactName = artifactName;

    await assignment.save();

    await Notification.create({
      targetRole: 'student',
      title: `Assignment updated: ${assignment.title}`,
      link: '/student/assignments',
    });

    return res.json(assignment.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/submit', protect, async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found.');
    }

    assignment.studentId = req.user._id;
    assignment.studentName = req.user.name;
    assignment.artifactName = req.body.artifactName || assignment.artifactName;
    assignment.submittedAt = new Date();
    assignment.status = 'pending';
    await assignment.save();

    await Notification.create({
      targetRole: 'instructor',
      recipientId: assignment.instructorId,
      title: `${req.user.name} submitted ${assignment.title}`,
      link: '/instructor/assignments',
    });

    return res.json(assignment.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/:id/grade',
  protect,
  authorizeRoles('instructor'),
  async (req, res, next) => {
    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        res.status(404);
        throw new Error('Assignment not found.');
      }

      const score = Math.min(100, Math.max(0, Number(req.body.score || 0)));
      assignment.score = score;
      assignment.feedback = req.body.feedback || '';
      assignment.status = 'approved';
      await assignment.save();

      await Notification.create({
        targetRole: 'student',
        recipientId: assignment.studentId || null,
        title: `Assignment graded (${score}/100): ${assignment.title}`,
        link: '/student/assignments',
      });

      return res.json(assignment.toJSON());
    } catch (err) {
      return next(err);
    }
  }
);

export default router;