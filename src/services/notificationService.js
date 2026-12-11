import { STORAGE_KEYS, USER_ROLES } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
const NOTIF_STORAGE_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}notifications`;
export const NOTIF_EVENT = 'edulearn:notifications-updated';
export const LIVE_SYNC_EVENT = 'edulearn:live-sync';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-seed-1',
    targetRole: USER_ROLES.STUDENT,
    title: 'New quiz available: React 19 Architecture Assessment',
    link: '/student/quizzes',
    createdAt: '2026-12-09T10:00:00Z',
    unread: true,
  },
  {
    id: 'notif-seed-2',
    targetRole: USER_ROLES.STUDENT,
    title: 'Instructor posted a new assignment in React 19 Architecture',
    link: '/student/assignments',
    createdAt: '2026-12-08T14:20:00Z',
    unread: true,
  },
];

function readNotifications() {
  try {
    const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_NOTIFICATIONS;
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

function writeNotifications(list) {
  localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(NOTIF_EVENT));
  window.dispatchEvent(new Event(LIVE_SYNC_EVENT));
}

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  if (!token) return [];
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    ...options,
  });
  if (!response.ok) return [];
  return response.json().catch(() => []);
}

export const notificationService = {
  async getForRole(role) {
    if (!USE_MOCK) {
      return apiRequest('/notifications');
    }
    return readNotifications().filter((item) => item.targetRole === role);
  },

  push({ targetRole = USER_ROLES.STUDENT, title, link = '' }) {
    if (!USE_MOCK || !title) return null;
    const current = readNotifications();
    const nextItem = {
      id: `notif-${Date.now()}`,
      targetRole,
      title,
      link,
      createdAt: new Date().toISOString(),
      unread: true,
    };
    writeNotifications([nextItem, ...current].slice(0, 25));
    return nextItem;
  },

  async markAllRead(role) {
    if (!USE_MOCK) {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      const items = await apiRequest('/notifications');
      return items.map((item) => ({ ...item, unread: false }));
    }

    const updated = readNotifications().map((item) =>
      item.targetRole === role ? { ...item, unread: false } : item
    );
    writeNotifications(updated);
    return updated.filter((item) => item.targetRole === role);
  },
};