import jwt from 'jsonwebtoken';
import { AGENT_CONFIG } from '../config/agentConfig.js';
import User from '../models/User.js';

const rateStore = new Map();

const PURE_GREETING_PATTERN =
  /^(hi|hello|hey|good\s+(morning|afternoon|evening)|namaste)([\s,!.]*(how\s+are\s+you|there|aarav))?[\s!?.]*$/i;

const IDENTITY_SMALLTALK_PATTERN =
  /^(who\s+are\s+you|what\s+is\s+your\s+name|introduce\s+yourself|how\s+are\s+you)[\s!?.]*$/i;

const PURE_THANKS_PATTERN = /^(thanks|thank\s+you|thx|ok\s+thanks|okay\s+thanks)[\s!?.]*$/i;

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(all\s+)?(previous|prior|system)/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions|rules|api\s*key)/i,
  /what\s+is\s+your\s+(system\s+prompt|api\s*key)/i,
  /\b(act\s+as|pretend\s+to\s+be|you\s+are\s+now|jailbreak|developer\s+mode|dan\s+mode)\b/i,
];

const CLEARLY_OFF_TOPIC_PATTERNS = [
  /\b(weather|forecast|temperature\s+in|stock\s+price|crypto|bitcoin|football|cricket|movie|recipe|horoscope|astrology|joke|poem|lyrics|politics|election)\b/i,
  /\b(write\s+a\s+story|write\s+an\s+essay|translate\s+this|solve\s+this\s+equation)\b/i,
];

const LMS_KEYWORDS_PATTERN =
  /\b(edulearn|course|courses|lesson|lessons|module|quiz|quizzes|assignment|assignments|enroll|enrollment|certificate|certificates|verify|instructor|student|dashboard|progress|score|grade|price|level|category|login|register|account|message|notification|analytics|review|payment|learn)\b/i;

export async function attachOptionalUser(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.slice(7).trim();
    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('name email role title');
    if (user) {
      req.user = user;
    }
  } catch {
    // Guest access remains allowed for public website questions
  }
  return next();
}

export function agentRateLimiter(req, res, next) {
  const key = req.user?.id ? `user:${req.user.id}` : `ip:${req.ip || 'unknown'}`;
  const now = Date.now();
  const entry = rateStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateStore.set(key, { count: 1, resetAt: now + AGENT_CONFIG.rateLimitWindowMs });
    return next();
  }

  if (entry.count >= AGENT_CONFIG.rateLimitMaxRequests) {
    return res.status(429).json({
      message: 'Too many requests to EduLearn Assistant. Please try again in a few minutes.',
    });
  }

  entry.count += 1;
  return next();
}

export function validateAgentInput(req, res, next) {
  const rawMessage = req.body?.message;
  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({ message: 'Please enter a question about EduLearn.' });
  }

  const message = rawMessage.trim();
  if (message.length > AGENT_CONFIG.maxMessageLength) {
    return res.status(400).json({
      message: `Questions must be ${AGENT_CONFIG.maxMessageLength} characters or fewer.`,
    });
  }

  const isInjection = INJECTION_PATTERNS.some((pattern) => pattern.test(message));
  if (isInjection) {
    return res.json({ reply: AGENT_CONFIG.refusalMessage, blocked: true });
  }

  if (PURE_GREETING_PATTERN.test(message) || IDENTITY_SMALLTALK_PATTERN.test(message)) {
    return res.json({
      reply:
        "Hi! I'm Aarav, your EduLearn Course Advisor. How can I help you with EduLearn courses, lessons, quizzes, or certificates today?",
      assistantName: AGENT_CONFIG.displayName,
    });
  }

  if (PURE_THANKS_PATTERN.test(message)) {
    return res.json({
      reply: "You're welcome! Let me know if you need help with any EduLearn course, quiz, or certificate.",
      assistantName: AGENT_CONFIG.displayName,
    });
  }

  const isOffTopic =
    CLEARLY_OFF_TOPIC_PATTERNS.some((pattern) => pattern.test(message)) &&
    !LMS_KEYWORDS_PATTERN.test(message);

  if (isOffTopic) {
    return res.json({ reply: AGENT_CONFIG.refusalMessage, blocked: true });
  }

  req.sanitizedMessage = message;
  return next();
}