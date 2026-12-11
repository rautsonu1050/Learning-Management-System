import express from 'express';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import Course from '../models/Course.js';
import Notification from '../models/Notification.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const courses = await Course.find().sort({ updatedAt: -1 });
    return res.json(courses.map((c) => c.toJSON()));
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404);
      throw new Error('Course not found.');
    }
    return res.json(course.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.post('/', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    const { title, category, level, price, duration, status, thumbnail, description } =
      req.body;

    const course = await Course.create({
      title,
      category,
      level,
      price: Number(price || 0),
      duration: duration || '4h 00m',
      status: status === 'published' ? 'published' : 'draft',
      thumbnail: thumbnail || '',
      description,
      instructorId: req.user._id,
      instructorName: req.user.name,
      modules: [{ title: 'Module 1: Getting Started', lessons: [] }],
    });

    if (course.status === 'published') {
      await Notification.create({
        targetRole: 'student',
        title: `New course published: ${course.title}`,
        link: `/student/courses/${course.id}`,
      });
    }

    return res.status(201).json(course.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404);
      throw new Error('Course not found.');
    }

    const wasPublished = course.status === 'published';
    Object.assign(course, req.body);
    await course.save();

    if (!wasPublished && course.status === 'published') {
      await Notification.create({
        targetRole: 'student',
        title: `New course published: ${course.title}`,
        link: `/student/courses/${course.id}`,
      });
    } else if (course.status === 'published') {
      await Notification.create({
        targetRole: 'student',
        title: `Course updated: ${course.title}`,
        link: `/student/courses/${course.id}`,
      });
    }

    return res.json(course.toJSON());
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', protect, authorizeRoles('instructor'), async (req, res, next) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404);
      throw new Error('Course not found.');
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/:id/modules',
  protect,
  authorizeRoles('instructor'),
  async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) {
        res.status(404);
        throw new Error('Course not found.');
      }

      course.modules.push({ title: req.body.title, lessons: [] });
      await course.save();

      if (course.status === 'published') {
        await Notification.create({
          targetRole: 'student',
          title: `New module added to ${course.title}: ${req.body.title}`,
          link: `/student/courses/${course.id}/learn`,
        });
      }

      return res.status(201).json(course.toJSON());
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/:id/modules/:moduleId/lessons',
  protect,
  authorizeRoles('instructor'),
  async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) {
        res.status(404);
        throw new Error('Course not found.');
      }

      const targetModule = course.modules.id(req.params.moduleId);
      if (!targetModule) {
        res.status(404);
        throw new Error('Module not found.');
      }

      targetModule.lessons.push(req.body);
      await course.save();

      if (course.status === 'published') {
        await Notification.create({
          targetRole: 'student',
          title: `New lesson added to ${course.title}: ${req.body.title}`,
          link: `/student/courses/${course.id}/learn`,
        });
      }

      return res.status(201).json(course.toJSON());
    } catch (err) {
      return next(err);
    }
  }
);

router.put(
  '/:id/modules/:moduleId/lessons/:lessonId',
  protect,
  authorizeRoles('instructor'),
  async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) {
        res.status(404);
        throw new Error('Course not found.');
      }

      const targetModule = course.modules.id(req.params.moduleId);
      if (!targetModule) {
        res.status(404);
        throw new Error('Module not found.');
      }

      const targetLesson = targetModule.lessons.id(req.params.lessonId);
      if (!targetLesson) {
        res.status(404);
        throw new Error('Lesson not found.');
      }

      const { title, duration, videoUrl, resourceName, summary } = req.body;
      if (title !== undefined) targetLesson.title = title;
      if (duration !== undefined) targetLesson.duration = duration;
      if (videoUrl !== undefined) targetLesson.videoUrl = videoUrl;
      if (resourceName !== undefined) targetLesson.resourceName = resourceName;
      if (summary !== undefined) targetLesson.summary = summary;

      await course.save();

      if (course.status === 'published') {
        await Notification.create({
          targetRole: 'student',
          title: `Lesson updated in ${course.title}: ${targetLesson.title}`,
          link: `/student/courses/${course.id}/learn`,
        });
      }

      return res.json(course.toJSON());
    } catch (err) {
      return next(err);
    }
  }
);

router.delete(
  '/:id/modules/:moduleId/lessons/:lessonId',
  protect,
  authorizeRoles('instructor'),
  async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) {
        res.status(404);
        throw new Error('Course not found.');
      }

      const targetModule = course.modules.id(req.params.moduleId);
      if (!targetModule) {
        res.status(404);
        throw new Error('Module not found.');
      }

      targetModule.lessons.pull({ _id: req.params.lessonId });
      await course.save();
      return res.json(course.toJSON());
    } catch (err) {
      return next(err);
    }
  }
);

export default router;