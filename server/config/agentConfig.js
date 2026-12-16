export const AGENT_CONFIG = Object.freeze({
  displayName: 'Aarav, the EduLearn Course Advisor',
  provider: (process.env.EDULEARN_AI_PROVIDER || 'groq').toLowerCase(),
  model: process.env.EDULEARN_AI_MODEL || 'openai/gpt-oss-20b',
  temperature: 0.2,
  maxOutputTokens: 900,
  maxMessageLength: 400,
  maxHistoryMessages: 6,
  rateLimitWindowMs: 15 * 60 * 1000, // 15 minutes
  rateLimitMaxRequests: process.env.NODE_ENV === 'production' ? 15 : 100,
  refusalMessage:
    "I'm Aarav, your EduLearn Course Advisor — I can only help with EduLearn courses, lessons, quizzes, assignments, and certificates.",
});

export function getAgentApiKey() {
  return (process.env.EDULEARN_AI_API_KEY || '').trim();
}