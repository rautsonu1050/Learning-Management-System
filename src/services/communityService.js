import { notificationService } from '@/services/notificationService';
import { STORAGE_KEYS, USER_ROLES } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
const PREFIX = import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_';
const ASSIGNMENTS_KEY = `${PREFIX}assignments`;
const MESSAGES_KEY = `${PREFIX}messages`;

const INITIAL_ASSIGNMENTS = [
  {
    id: 'asg-1',
    title: 'React 19 Context Optimization Lab',
    courseTitle: 'React 19 & Modern Frontend Architecture',
    studentName: 'Alex Rivera',
    submittedAt: '2026-12-08T14:20:00Z',
    status: 'pending',
    score: null,
    feedback: '',
    artifactName: 'context-memo-lab.zip',
  },
  {
    id: 'asg-2',
    title: 'Accessible Modal & Focus Trap Audit',
    courseTitle: 'Design Systems with Tailwind CSS v4',
    studentName: 'Maya Lin',
    submittedAt: '2026-12-07T09:15:00Z',
    status: 'approved',
    score: 96,
    feedback: 'Clean keyboard handling and ARIA attributes throughout.',
    artifactName: 'modal-accessibility-report.pdf',
  },
];

const INITIAL_THREADS = [
  {
    id: 'thr-1',
    studentId: 'stud-1',
    studentName: 'Alex Rivera',
    courseTitle: 'React 19 & Modern Frontend Architecture',
    unreadForInstructor: true,
    messages: [
      {
        id: 'm-1',
        sender: 'student',
        text: 'Hi Dr. Jenkins, should we split AuthContext state from action dispatchers in large apps?',
        sentAt: '2026-12-09T16:10:00Z',
      },
    ],
  },
];

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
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
    throw new Error(data.message || 'Request failed.');
  }
  return data;
}

export const communityService = {
  // Assignments
  async getAssignments() {
    if (!USE_MOCK) return apiRequest('/assignments');
    return readLocal(ASSIGNMENTS_KEY, INITIAL_ASSIGNMENTS);
  },

  async createAssignment(payload) {
    if (!USE_MOCK) {
      return apiRequest('/assignments', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    const current = readLocal(ASSIGNMENTS_KEY, INITIAL_ASSIGNMENTS);
    const created = {
      id: `asg-${Date.now()}`,
      title: payload.title.trim(),
      courseId: payload.courseId || null,
      courseTitle: payload.courseTitle,
      studentName: 'Unassigned (Published Prompt)',
      submittedAt: new Date().toISOString(),
      status: 'pending',
      score: null,
      feedback: '',
      artifactName: payload.artifactName || 'assignment-brief.pdf',
    };
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify([created, ...current]));
    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `New assignment posted: ${created.title}`,
      link: '/student/assignments',
    });
    return created;
  },

  async updateAssignment(assignmentId, payload) {
    if (!USE_MOCK) {
      return apiRequest(`/assignments/${assignmentId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    }
    const current = readLocal(ASSIGNMENTS_KEY, INITIAL_ASSIGNMENTS);
    const updated = current.map((item) =>
      item.id === assignmentId
        ? {
            ...item,
            title: payload.title?.trim() ?? item.title,
            courseId: payload.courseId ?? item.courseId,
            courseTitle: payload.courseTitle ?? item.courseTitle,
            artifactName: payload.artifactName ?? item.artifactName,
          }
        : item
    );
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(updated));
    const target = updated.find((i) => i.id === assignmentId);
    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `Assignment updated: ${target?.title}`,
      link: '/student/assignments',
    });
    return target;
  },

  async submitAssignment(assignmentId, artifactName, user) {
    if (!USE_MOCK) {
      return apiRequest(`/assignments/${assignmentId}/submit`, {
        method: 'PATCH',
        body: JSON.stringify({ artifactName }),
      });
    }
    const current = readLocal(ASSIGNMENTS_KEY, INITIAL_ASSIGNMENTS);
    const updated = current.map((item) =>
      item.id === assignmentId
        ? {
            ...item,
            studentId: user?.id,
            studentName: user?.name || 'Student',
            artifactName: artifactName.trim(),
            submittedAt: new Date().toISOString(),
            status: 'pending',
          }
        : item
    );
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(updated));
    return updated.find((i) => i.id === assignmentId);
  },

  async gradeAssignment(assignmentId, { score, feedback }) {
    if (!USE_MOCK) {
      return apiRequest(`/assignments/${assignmentId}/grade`, {
        method: 'PATCH',
        body: JSON.stringify({ score, feedback }),
      });
    }
    const numericScore = Math.min(100, Math.max(0, Number(score) || 0));
    const current = readLocal(ASSIGNMENTS_KEY, INITIAL_ASSIGNMENTS);
    const updated = current.map((item) =>
      item.id === assignmentId
        ? { ...item, status: 'approved', score: numericScore, feedback: feedback.trim() }
        : item
    );
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(updated));
    const target = updated.find((i) => i.id === assignmentId);
    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `Assignment graded (${numericScore}/100): ${target?.title}`,
      link: '/student/assignments',
    });
    return target;
  },

  // Messages
  async getThreads() {
    if (!USE_MOCK) return apiRequest('/messages');
    return readLocal(MESSAGES_KEY, INITIAL_THREADS);
  },

  async startThread({ studentId, studentName, courseTitle, text, sender }) {
    if (!USE_MOCK) {
      return apiRequest('/messages', {
        method: 'POST',
        body: JSON.stringify({ studentId, courseTitle, text }),
      });
    }
    const current = readLocal(MESSAGES_KEY, INITIAL_THREADS);
    const newThread = {
      id: `thr-${Date.now()}`,
      studentId,
      studentName,
      courseTitle,
      unreadForInstructor: sender === 'student',
      messages: [
        { id: `m-${Date.now()}`, sender, text: text.trim(), sentAt: new Date().toISOString() },
      ],
    };
    localStorage.setItem(MESSAGES_KEY, JSON.stringify([newThread, ...current]));
    if (sender === 'instructor') {
      notificationService.push({
        targetRole: USER_ROLES.STUDENT,
        title: `Instructor sent you a message about ${courseTitle}`,
        link: '/student/messages',
      });
    }
    return newThread;
  },

  async replyThread(threadId, { text, sender }) {
    if (!USE_MOCK) {
      return apiRequest(`/messages/${threadId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
    }
    const current = readLocal(MESSAGES_KEY, INITIAL_THREADS);
    const updated = current.map((t) =>
      t.id === threadId
        ? {
            ...t,
            unreadForInstructor: sender === 'student',
            messages: [
              ...t.messages,
              { id: `m-${Date.now()}`, sender, text: text.trim(), sentAt: new Date().toISOString() },
            ],
          }
        : t
    );
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
    const target = updated.find((t) => t.id === threadId);
    if (sender === 'instructor') {
      notificationService.push({
        targetRole: USER_ROLES.STUDENT,
        title: `New message from Instructor in ${target?.courseTitle}`,
        link: '/student/messages',
      });
    }
    return target;
  },

  async markThreadRead(threadId) {
    if (!USE_MOCK) {
      return apiRequest(`/messages/${threadId}/read`, { method: 'PATCH' });
    }
    const current = readLocal(MESSAGES_KEY, INITIAL_THREADS);
    const updated = current.map((t) =>
      t.id === threadId ? { ...t, unreadForInstructor: false } : t
    );
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
    return updated.find((t) => t.id === threadId);
  },
};