import express from 'express';
import {
  agentRateLimiter,
  attachOptionalUser,
  validateAgentInput,
} from '../middleware/agentGuardMiddleware.js';
import { askEduLearnAgent } from '../services/agentService.js';

const router = express.Router();

router.post('/chat', attachOptionalUser, agentRateLimiter, validateAgentInput, async (req, res, next) => {
  try {
    const result = await askEduLearnAgent({
      message: req.sanitizedMessage,
      history: req.body?.history,
      user: req.user || null,
    });
    return res.json(result);
  } catch (error) {
    return next(error);
  }
});

export default router;