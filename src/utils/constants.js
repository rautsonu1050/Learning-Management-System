export const COLORS = Object.freeze({
  primary: '#4F46E5',
  primaryHover: '#4338CA',
  secondary: '#7C3AED',
  sidebar: '#0F172A',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  heading: '#0F172A',
  textPrimary: '#334155',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  white: '#FFFFFF',
  success: '#16A34A',
  warning: '#F59E0B',
  danger: '#DC2626',
  info: '#2563EB',
});

export const USER_ROLES = Object.freeze({
  INSTRUCTOR: 'instructor',
  STUDENT: 'student',
});

export const COURSE_CATEGORIES = [
  'Web Development',
  'Data Science',
  'UI/UX Design',
  'Cloud & DevOps',
  'Mobile Development',
  'Business & Product',
];

export const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const STATUS_STYLES = Object.freeze({
  completed: {
    label: 'Completed',
    text: '#15803D',
    bg: '#DCFCE7',
    border: '#BBF7D0',
  },
  approved: {
    label: 'Approved',
    text: '#15803D',
    bg: '#DCFCE7',
    border: '#BBF7D0',
  },
  active: {
    label: 'Active',
    text: '#15803D',
    bg: '#DCFCE7',
    border: '#BBF7D0',
  },
  pending: {
    label: 'Pending',
    text: '#B45309',
    bg: '#FEF3C7',
    border: '#FDE68A',
  },
  upcoming: {
    label: 'Upcoming',
    text: '#B45309',
    bg: '#FEF3C7',
    border: '#FDE68A',
  },
  failed: {
    label: 'Failed',
    text: '#B91C1C',
    bg: '#FEE2E2',
    border: '#FECACA',
  },
  rejected: {
    label: 'Rejected',
    text: '#B91C1C',
    bg: '#FEE2E2',
    border: '#FECACA',
  },
  info: {
    label: 'Info',
    text: '#1D4ED8',
    bg: '#DBEAFE',
    border: '#BFDBFE',
  },
});

export const PAGINATION_DEFAULTS = Object.freeze({
  PAGE_SIZE: 8,
  MAX_VISIBLE_PAGES: 5,
});

const STORAGE_PREFIX = import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_';

export const STORAGE_KEYS = Object.freeze({
  AUTH_USER: `${STORAGE_PREFIX}auth_user`,
  AUTH_TOKEN: `${STORAGE_PREFIX}auth_token`,
  USERS: `${STORAGE_PREFIX}users`,
  COURSES: `${STORAGE_PREFIX}courses`,
  ENROLLMENTS: `${STORAGE_PREFIX}enrollments`,
  PROGRESS: `${STORAGE_PREFIX}progress`,
  QUIZ_RESULTS: `${STORAGE_PREFIX}quiz_results`,
});