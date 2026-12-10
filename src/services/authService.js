import { STORAGE_KEYS, USER_ROLES } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

export const DEMO_ACCOUNTS = Object.freeze([
  {
    id: 'inst-1',
    name: 'Dr. Sarah Jenkins',
    email: 'instructor@edulearn.com',
    password: 'Password@123',
    role: USER_ROLES.INSTRUCTOR,
    title: 'Senior Full-Stack Instructor',
    bio: 'Teaching modern web architecture, React, and scalable cloud systems.',
  },
  {
    id: 'stud-1',
    name: 'Alex Rivera',
    email: 'student@edulearn.com',
    password: 'Password@123',
    role: USER_ROLES.STUDENT,
    title: 'Computer Science Student',
    bio: 'Focused on frontend engineering and full-stack JavaScript.',
  },
]);

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _removed, ...safeUser } = user;
  return safeUser;
}

function readStoredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEMO_ACCOUNTS));
      return [...DEMO_ACCOUNTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEMO_ACCOUNTS];
  } catch {
    return [...DEMO_ACCOUNTS];
  }
}

function writeStoredUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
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
    throw new Error(data.message || 'Authentication request failed.');
  }
  return data;
}

export const authService = {
  async login({ email, password }) {
    if (!USE_MOCK) {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, data.token);
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(data.user));
      return data.user;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = readStoredUsers();
    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!matchedUser) {
      throw new Error('Invalid email or password. Please check your credentials and try again.');
    }

    const safeUser = sanitizeUser(matchedUser);
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, `demo-token-${safeUser.id}`);
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(safeUser));
    return safeUser;
  },

  async register({ name, email, password, role = USER_ROLES.STUDENT }) {
    if (!USE_MOCK) {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
      });
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, data.token);
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(data.user));
      return data.user;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = readStoredUsers();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const validRole =
      role === USER_ROLES.INSTRUCTOR ? USER_ROLES.INSTRUCTOR : USER_ROLES.STUDENT;

    const newUser = {
      id: `${validRole === USER_ROLES.INSTRUCTOR ? 'inst' : 'stud'}-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: validRole,
      title: validRole === USER_ROLES.INSTRUCTOR ? 'Course Instructor' : 'Student',
      bio: '',
      createdAt: new Date().toISOString(),
    };

    writeStoredUsers([...users, newUser]);

    const safeUser = sanitizeUser(newUser);
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, `demo-token-${safeUser.id}`);
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(safeUser));
    return safeUser;
  },

  async logout() {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async updateProfile(updates) {
    const current = this.getCurrentUser();
    if (!current) {
      throw new Error('No authenticated user found.');
    }

    if (!USE_MOCK) {
      const data = await apiRequest('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(data.user));
      return data.user;
    }

    const users = readStoredUsers();
    const updatedUsers = users.map((u) =>
      u.id === current.id ? { ...u, ...updates, id: u.id, role: u.role } : u
    );
    writeStoredUsers(updatedUsers);

    const updatedUser = sanitizeUser(updatedUsers.find((u) => u.id === current.id));
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(updatedUser));
    return updatedUser;
  },
};