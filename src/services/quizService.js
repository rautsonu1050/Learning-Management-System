import { notificationService } from '@/services/notificationService';
import { STORAGE_KEYS, USER_ROLES } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
const QUIZZES_STORAGE_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}quizzes`;

export const INITIAL_QUIZZES = [
  {
    id: 'quiz-react-19',
    courseId: 'course-react-19',
    title: 'React 19 Architecture Assessment',
    passingScore: 70,
    timeLimitMinutes: 15,
    createdAt: '2026-11-28T10:00:00Z',
    questions: [
      {
        id: 'q-r1',
        prompt: 'Why should React Context provider values be wrapped in useMemo?',
        options: [
          'To persist context data into localStorage automatically',
          'To avoid creating a new object reference on every parent render',
          'To allow hooks to be called conditionally inside loops',
          'To bypass React Router route guards',
        ],
        correctIndex: 1,
        explanation:
          'Memoizing the context value keeps the object reference stable so consumers only re-render when actual dependencies change.',
      },
      {
        id: 'q-r2',
        prompt: 'Which component ensures unauthenticated users are redirected to /login?',
        options: [
          'PageHeader',
          'ProtectedRoute',
          'SearchBar',
          'LoadingSpinner',
        ],
        correctIndex: 1,
        explanation:
          'ProtectedRoute checks authentication state and allowedRoles before rendering child routes.',
      },
      {
        id: 'q-r3',
        prompt: 'Where should reusable API or localStorage calls live in a scalable React app?',
        options: [
          'Inside CSS @theme blocks',
          'Inside dedicated service modules under src/services/',
          'Inside index.html <head>',
          'Inside public/logo.svg',
        ],
        correctIndex: 1,
        explanation:
          'Keeping data access inside src/services/ makes swapping mock storage for a backend API straightforward.',
      },
    ],
  },
  {
    id: 'quiz-tailwind-ui',
    courseId: 'course-tailwind-ui',
    title: 'Design Systems & Accessibility Quiz',
    passingScore: 70,
    timeLimitMinutes: 10,
    createdAt: '2026-11-22T12:00:00Z',
    questions: [
      {
        id: 'q-t1',
        prompt: 'Which attribute should decorative icons next to visible button text have?',
        options: [
          'role="dialog"',
          'aria-hidden="true"',
          'tabIndex="0"',
          'aria-modal="true"',
        ],
        correctIndex: 1,
        explanation:
          'Decorative icons alongside descriptive text are hidden from screen readers using aria-hidden="true".',
      },
      {
        id: 'q-t2',
        prompt: 'What is the minimum recommended contrast ratio for normal body text?',
        options: ['1.5:1', '2.5:1', '4.5:1', '10:1'],
        correctIndex: 2,
        explanation: 'WCAG AA requires at least 4.5:1 contrast for normal body text.',
      },
    ],
  },
  {
    id: 'quiz-node-express',
    courseId: 'course-node-express',
    title: 'Express & MongoDB API Fundamentals',
    passingScore: 70,
    timeLimitMinutes: 15,
    createdAt: '2026-11-19T14:00:00Z',
    questions: [
      {
        id: 'q-n1',
        prompt: 'Which HTTP status code indicates a newly created resource?',
        options: ['200 OK', '201 Created', '401 Unauthorized', '404 Not Found'],
        correctIndex: 1,
        explanation: '201 Created signals that a POST request succeeded and created a resource.',
      },
      {
        id: 'q-n2',
        prompt: 'Why is password hashing required before storing user credentials in MongoDB?',
        options: [
          'To speed up CSS rendering',
          'To protect user passwords even if database records are exposed',
          'To make URLs shorter',
          'To enable Vite hot module replacement',
        ],
        correctIndex: 1,
        explanation: 'Salted hashing (e.g., bcrypt/argon2) prevents plaintext password exposure.',
      },
    ],
  },
];

function readQuizzes() {
  try {
    const raw = localStorage.getItem(QUIZZES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(INITIAL_QUIZZES));
      return [...INITIAL_QUIZZES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_QUIZZES];
  } catch {
    return [...INITIAL_QUIZZES];
  }
}

function writeQuizzes(quizzes) {
  localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(quizzes));
}

function readQuizResults() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_RESULTS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQuizResults(results) {
  localStorage.setItem(STORAGE_KEYS.QUIZ_RESULTS, JSON.stringify(results));
}

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Quiz request failed.');
  }
  return data;
}

export function calculateQuizScore(quiz, selectedAnswers = {}) {
  const questions = quiz?.questions || [];
  if (questions.length === 0) {
    return {
      correctCount: 0,
      totalQuestions: 0,
      percentage: 0,
      passed: false,
      breakdown: [],
    };
  }

  let correctCount = 0;
  const breakdown = questions.map((question) => {
    const selectedIndex =
      selectedAnswers[question.id] !== undefined
        ? Number(selectedAnswers[question.id])
        : null;
    const isCorrect = selectedIndex === Number(question.correctIndex);
    if (isCorrect) correctCount += 1;

    return {
      questionId: question.id,
      prompt: question.prompt,
      options: question.options,
      selectedIndex,
      correctIndex: Number(question.correctIndex),
      isCorrect,
      explanation: question.explanation || '',
    };
  });

  const percentage = Math.round((correctCount / questions.length) * 100);
  const passingScore = Number(quiz.passingScore ?? 70);

  return {
    correctCount,
    totalQuestions: questions.length,
    percentage,
    passed: percentage >= passingScore,
    breakdown,
  };
}

export const quizService = {
  async getQuizzes() {
    if (!USE_MOCK) {
      return apiRequest('/quizzes');
    }
    return readQuizzes();
  },

  async getQuizById(quizId) {
    if (!USE_MOCK) {
      return apiRequest(`/quizzes/${quizId}`);
    }
    const quizzes = readQuizzes();
    const quiz = quizzes.find((q) => q.id === quizId);
    if (!quiz) throw new Error('Quiz not found.');
    return quiz;
  },

  async getQuizByCourseId(courseId) {
    if (!USE_MOCK) {
      return apiRequest(`/quizzes/course/${courseId}`);
    }
    const quizzes = readQuizzes();
    return quizzes.find((q) => q.courseId === courseId) || null;
  },

  async createQuiz(payload) {
    if (!USE_MOCK) {
      return apiRequest('/quizzes', {
        method: 'POST',
        body: JSON.stringify({
          courseId: payload.courseId,
          title: payload.title.trim(),
          passingScore: Number(payload.passingScore || 70),
          timeLimitMinutes: Number(payload.timeLimitMinutes || 15),
          questions: (payload.questions || []).map(
            ({ prompt, options, correctIndex, explanation }) => ({
              prompt,
              options,
              correctIndex,
              explanation,
            })
          ),
        }),
      });
    }

    const quizzes = readQuizzes();
    const newQuiz = {
      id: `quiz-${Date.now()}`,
      courseId: payload.courseId,
      title: payload.title.trim(),
      passingScore: Number(payload.passingScore || 70),
      timeLimitMinutes: Number(payload.timeLimitMinutes || 15),
      createdAt: new Date().toISOString(),
      questions: payload.questions || [],
    };
    writeQuizzes([newQuiz, ...quizzes]);

    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `New quiz published: ${newQuiz.title}`,
      link: '/student/quizzes',
    });

    return newQuiz;
  },

  async updateQuiz(quizId, payload) {
    const body = {
      courseId: payload.courseId,
      title: payload.title.trim(),
      passingScore: Number(payload.passingScore || 70),
      timeLimitMinutes: Number(payload.timeLimitMinutes || 15),
      questions: (payload.questions || []).map(
        ({ prompt, options, correctIndex, explanation }) => ({
          prompt,
          options,
          correctIndex,
          explanation,
        })
      ),
    };

    if (!USE_MOCK) {
      return apiRequest(`/quizzes/${quizId}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      });
    }

    const quizzes = readQuizzes();
    const updated = quizzes.map((q) => (q.id === quizId ? { ...q, ...body } : q));
    writeQuizzes(updated);
    const target = updated.find((q) => q.id === quizId);

    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `Quiz updated: ${target?.title}`,
      link: '/student/quizzes',
    });

    return target;
  },

  async deleteQuiz(quizId) {
    if (!USE_MOCK) {
      return apiRequest(`/quizzes/${quizId}`, { method: 'DELETE' });
    }
    const quizzes = readQuizzes();
    writeQuizzes(quizzes.filter((q) => q.id !== quizId));
    return { deletedId: quizId };
  },

  async submitQuizAttempt(user, quiz, selectedAnswers) {
    if (!USE_MOCK) {
      return apiRequest(`/quizzes/${quiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: selectedAnswers }),
      });
    }

    const result = calculateQuizScore(quiz, selectedAnswers);
    const attempt = {
      id: `attempt-${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      courseId: quiz.courseId,
      studentId: user?.id || 'guest',
      studentName: user?.name || 'Student',
      submittedAt: new Date().toISOString(),
      ...result,
    };

    const existing = readQuizResults();
    writeQuizResults([attempt, ...existing]);
    return attempt;
  },

  async getAttemptById(attemptId) {
    if (!USE_MOCK) {
      return apiRequest(`/quizzes/attempts/${attemptId}`);
    }
    const results = readQuizResults();
    const attempt = results.find((r) => r.id === attemptId);
    if (!attempt) throw new Error('Quiz result not found.');
    return attempt;
  },

  async getStudentAttempts(studentId) {
    if (!USE_MOCK) {
      return apiRequest('/quizzes/attempts/my');
    }
    const results = readQuizResults();
    return results.filter((r) => r.studentId === studentId);
  },
};