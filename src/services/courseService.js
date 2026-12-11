import { INITIAL_COURSES } from '@/data/courses';
import { notificationService } from '@/services/notificationService';
import { STORAGE_KEYS, USER_ROLES } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

function createDefaultThumbnail(title = 'EduLearn Course') {
  const safeLabel = String(title).slice(0, 28).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">
    <rect width="640" height="360" fill="#0F172A" />
    <circle cx="550" cy="70" r="110" fill="#4F46E5" fill-opacity="0.3" />
    <circle cx="100" cy="300" r="85" fill="#7C3AED" fill-opacity="0.22" />
    <rect x="44" y="44" width="128" height="28" rx="14" fill="#FFFFFF" fill-opacity="0.16" />
    <text x="64" y="63" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="13" font-weight="600">EDULEARN</text>
    <text x="44" y="210" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="26" font-weight="700">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function readStoredCourses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COURSES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(INITIAL_COURSES));
      return [...INITIAL_COURSES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_COURSES];
  } catch {
    return [...INITIAL_COURSES];
  }
}

function writeStoredCourses(courses) {
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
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
    throw new Error(data.message || 'Course request failed.');
  }
  return data;
}

export const courseService = {
  async getCourses() {
    if (!USE_MOCK) {
      return apiRequest('/courses');
    }
    return readStoredCourses();
  },

  async getCourseById(courseId) {
    if (!USE_MOCK) {
      return apiRequest(`/courses/${courseId}`);
    }
    const courses = readStoredCourses();
    const course = courses.find((item) => item.id === courseId);
    if (!course) {
      throw new Error('Course not found.');
    }
    return course;
  },

  async createCourse(payload, instructor = null) {
    const thumbnail = payload.thumbnail?.trim() || createDefaultThumbnail(payload.title);
    if (!USE_MOCK) {
      return apiRequest('/courses', {
        method: 'POST',
        body: JSON.stringify({ ...payload, thumbnail }),
      });
    }

    const courses = readStoredCourses();
    const newCourse = {
      id: `course-${Date.now()}`,
      title: payload.title.trim(),
      category: payload.category,
      level: payload.level,
      price: Number(payload.price || 0),
      duration: payload.duration?.trim() || '4h 00m',
      rating: 0,
      reviewsCount: 0,
      enrolledCount: 0,
      completionRate: 0,
      status: payload.status === 'published' ? 'published' : 'draft',
      instructorId: instructor?.id || 'inst-1',
      instructorName: instructor?.name || 'Dr. Sarah Jenkins',
      thumbnail,
      description: payload.description.trim(),
      updatedAt: new Date().toISOString(),
      modules: [
        {
          id: `mod-${Date.now()}`,
          title: 'Module 1: Getting Started',
          lessons: [],
        },
      ],
    };

    const updated = [newCourse, ...courses];
    writeStoredCourses(updated);

    if (newCourse.status === 'published') {
      notificationService.push({
        targetRole: USER_ROLES.STUDENT,
        title: `New course published: ${newCourse.title}`,
        link: `/student/courses/${newCourse.id}`,
      });
    }

    return newCourse;
  },

  async updateCourse(courseId, updates) {
    if (!USE_MOCK) {
      return apiRequest(`/courses/${courseId}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    }

    const courses = readStoredCourses();
    const index = courses.findIndex((item) => item.id === courseId);
    if (index === -1) {
      throw new Error('Course not found.');
    }

    const existing = courses[index];
    const updatedCourse = {
      ...existing,
      ...updates,
      title: updates.title ? updates.title.trim() : existing.title,
      description: updates.description
        ? updates.description.trim()
        : existing.description,
      price: updates.price !== undefined ? Number(updates.price) : existing.price,
      thumbnail:
        updates.thumbnail !== undefined
          ? updates.thumbnail.trim() || createDefaultThumbnail(updates.title || existing.title)
          : existing.thumbnail,
      updatedAt: new Date().toISOString(),
    };

    const nextCourses = [...courses];
    nextCourses[index] = updatedCourse;
    writeStoredCourses(nextCourses);

    if (existing.status !== 'published' && updatedCourse.status === 'published') {
      notificationService.push({
        targetRole: USER_ROLES.STUDENT,
        title: `New course published: ${updatedCourse.title}`,
        link: `/student/courses/${updatedCourse.id}`,
      });
    } else if (updatedCourse.status === 'published') {
      notificationService.push({
        targetRole: USER_ROLES.STUDENT,
        title: `Course updated: ${updatedCourse.title}`,
        link: `/student/courses/${updatedCourse.id}`,
      });
    }

    return updatedCourse;
  },

  async deleteCourse(courseId) {
    if (!USE_MOCK) {
      return apiRequest(`/courses/${courseId}`, { method: 'DELETE' });
    }

    const courses = readStoredCourses();
    const filtered = courses.filter((item) => item.id !== courseId);
    if (filtered.length === courses.length) {
      throw new Error('Course not found.');
    }
    writeStoredCourses(filtered);
    return { deletedId: courseId };
  },

  async addModule(courseId, moduleTitle) {
    const trimmed = moduleTitle.trim();
    if (!trimmed) {
      throw new Error('Module title is required.');
    }

    if (!USE_MOCK) {
      return apiRequest(`/courses/${courseId}/modules`, {
        method: 'POST',
        body: JSON.stringify({ title: trimmed }),
      });
    }

    const course = await this.getCourseById(courseId);
    const nextModules = [
      ...(course.modules || []),
      {
        id: `mod-${Date.now()}`,
        title: trimmed,
        lessons: [],
      },
    ];

    return this.updateCourse(courseId, { modules: nextModules });
  },

  async addLesson(courseId, moduleId, lessonPayload) {
    const lessonBody = {
      title: lessonPayload.title.trim(),
      duration: lessonPayload.duration?.trim() || '10:00',
      videoUrl: lessonPayload.videoUrl?.trim() || '',
      resourceName: lessonPayload.resourceName?.trim() || '',
      summary: lessonPayload.summary?.trim() || '',
    };

    if (!USE_MOCK) {
      return apiRequest(`/courses/${courseId}/modules/${moduleId}/lessons`, {
        method: 'POST',
        body: JSON.stringify(lessonBody),
      });
    }

    const course = await this.getCourseById(courseId);
    const newLesson = { id: `les-${Date.now()}`, ...lessonBody };

    const nextModules = (course.modules || []).map((mod) =>
      mod.id === moduleId
        ? { ...mod, lessons: [...(mod.lessons || []), newLesson] }
        : mod
    );

    const updated = await this.updateCourse(courseId, { modules: nextModules });

    if (updated.status === 'published') {
      notificationService.push({
        targetRole: USER_ROLES.STUDENT,
        title: `New lesson added to ${updated.title}: ${newLesson.title}`,
        link: `/student/courses/${updated.id}/learn`,
      });
    }

    return updated;
  },

  async updateLesson(courseId, moduleId, lessonId, lessonPayload) {
    const lessonBody = {
      title: lessonPayload.title.trim(),
      duration: lessonPayload.duration?.trim() || '10:00',
      videoUrl: lessonPayload.videoUrl?.trim() || '',
      resourceName: lessonPayload.resourceName?.trim() || '',
      summary: lessonPayload.summary?.trim() || '',
    };

    if (!USE_MOCK) {
      return apiRequest(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
        method: 'PUT',
        body: JSON.stringify(lessonBody),
      });
    }

    const course = await this.getCourseById(courseId);
    const nextModules = (course.modules || []).map((mod) =>
      mod.id === moduleId
        ? {
            ...mod,
            lessons: (mod.lessons || []).map((les) =>
              les.id === lessonId ? { ...les, ...lessonBody } : les
            ),
          }
        : mod
    );

    const updated = await this.updateCourse(courseId, { modules: nextModules });

    if (updated.status === 'published') {
      notificationService.push({
        targetRole: USER_ROLES.STUDENT,
        title: `Lesson updated in ${updated.title}: ${lessonBody.title}`,
        link: `/student/courses/${updated.id}/learn`,
      });
    }

    return updated;
  },

  async deleteLesson(courseId, moduleId, lessonId) {
    if (!USE_MOCK) {
      return apiRequest(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
        method: 'DELETE',
      });
    }

    const course = await this.getCourseById(courseId);
    const nextModules = (course.modules || []).map((mod) =>
      mod.id === moduleId
        ? {
            ...mod,
            lessons: (mod.lessons || []).filter((les) => les.id !== lessonId),
          }
        : mod
    );

    return this.updateCourse(courseId, { modules: nextModules });
  },
};