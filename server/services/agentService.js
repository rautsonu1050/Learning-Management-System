import { AGENT_CONFIG, getAgentApiKey } from '../config/agentConfig.js';
import { buildLmsSystemPrompt } from '../prompts/lmsSystemPrompt.js';
import { buildWebsiteContext } from './agentContextService.js';

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string' &&
        item.content.trim()
    )
    .slice(-AGENT_CONFIG.maxHistoryMessages)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, AGENT_CONFIG.maxMessageLength),
    }));
}

async function callGroq({ apiKey, systemPrompt, history, message }) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((item) => ({ role: item.role, content: item.content })),
    { role: 'user', content: message },
  ];

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: AGENT_CONFIG.model,
      messages,
      temperature: AGENT_CONFIG.temperature,
      max_tokens: AGENT_CONFIG.maxOutputTokens,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Groq API request failed.');
  }

  return data?.choices?.[0]?.message?.content?.trim() || AGENT_CONFIG.refusalMessage;
}

function postFilterReply(reply) {
  const forbiddenLeakPatterns = [/WEBSITE DATA:/i, /STRICT RULES/i, /EDULEARN_AI_API_KEY/i];
  if (!reply || forbiddenLeakPatterns.some((pattern) => pattern.test(reply))) {
    return AGENT_CONFIG.refusalMessage;
  }
  return reply;
}

export async function askEduLearnAgent({ message, history = [], user = null }) {
  const apiKey = getAgentApiKey();
  if (!apiKey || apiKey === 'gsk_your_full_groq_secret_key_here') {
    throw new Error('EduLearn Assistant API key is not configured on the server.');
  }

  const websiteContext = await buildWebsiteContext(user, message);
  const systemPrompt = buildLmsSystemPrompt(websiteContext);
  const cleanHistory = sanitizeHistory(history);

  const rawReply = await callGroq({
    apiKey,
    systemPrompt,
    history: cleanHistory,
    message,
  });

  return {
    reply: postFilterReply(rawReply),
    assistantName: AGENT_CONFIG.displayName,
  };
}