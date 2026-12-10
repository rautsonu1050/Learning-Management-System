import { describe, expect, it } from 'vitest';
import { calculateQuizScore } from '@/services/quizService';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatRelativeTime,
  formatShortDate,
} from '@/utils/formatDate';

describe('formatDate utilities', () => {
  it('formats valid ISO dates and falls back gracefully on invalid inputs', () => {
    expect(formatDate('2026-12-09T10:00:00Z')).toMatch(/Dec 9, 2026/);
    expect(formatShortDate('2026-12-09T10:00:00Z')).toMatch(/Dec 9/);
    expect(formatDate('')).toBe('—');
    expect(formatDate('not-a-date')).toBe('—');
  });

  it('formats relative time strings', () => {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    expect(formatRelativeTime(tenMinutesAgo)).toBe('10m ago');
    expect(formatRelativeTime(new Date().toISOString())).toBe('Just now');
  });

  it('formats numbers and USD currency cleanly', () => {
    expect(formatNumber(1420)).toBe('1,420');
    expect(formatNumber('bad')).toBe('0');
    expect(formatCurrency(79)).toBe('$79');
  });
});

describe('calculateQuizScore', () => {
  const sampleQuiz = {
    id: 'quiz-sample',
    passingScore: 70,
    questions: [
      { id: 'q1', prompt: 'Q1', options: ['A', 'B'], correctIndex: 0 },
      { id: 'q2', prompt: 'Q2', options: ['A', 'B'], correctIndex: 1 },
      { id: 'q3', prompt: 'Q3', options: ['A', 'B'], correctIndex: 0 },
    ],
  };

  it('calculates passing score accurately', () => {
    const result = calculateQuizScore(sampleQuiz, { q1: 0, q2: 1, q3: 0 });
    expect(result.correctCount).toBe(3);
    expect(result.totalQuestions).toBe(3);
    expect(result.percentage).toBe(100);
    expect(result.passed).toBe(true);
  });

  it('marks score below passingScore as failed', () => {
    const result = calculateQuizScore(sampleQuiz, { q1: 0, q2: 0, q3: 1 });
    expect(result.correctCount).toBe(1);
    expect(result.percentage).toBe(33);
    expect(result.passed).toBe(false);
  });

  it('handles empty question lists safely', () => {
    const result = calculateQuizScore({ questions: [] }, {});
    expect(result.percentage).toBe(0);
    expect(result.passed).toBe(false);
  });
});