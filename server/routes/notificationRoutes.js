import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import Notification from '../models/Notification.js';

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const items = await Notification.find({
      targetRole: req.user.role,
      $or: [{ recipientId: null }, { recipientId: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .limit(25);

    const userIdStr = req.user._id.toString();
    const formatted = items.map((item) => {
      const json = item.toJSON();
      return {
        ...json,
        unread: !(item.readBy || []).some((id) => id.toString() === userIdStr),
      };
    });

    return res.json(formatted);
  } catch (err) {
    return next(err);
  }
});

router.patch('/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany(
      {
        targetRole: req.user.role,
        $or: [{ recipientId: null }, { recipientId: req.user._id }],
      },
      { $addToSet: { readBy: req.user._id } }
    );

    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;