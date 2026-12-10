import { INITIAL_COURSES } from '@/data/courses';
import { INITIAL_ENROLLMENTS } from '@/data/enrollments';
import { INITIAL_STUDENTS } from '@/data/students';
import { STORAGE_KEYS } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return Array.isArray(fallback) ? [...fallback] : { ...fallback };
    }
    return JSON.parse(raw);
  } catch {
    return Array.isArray(fallback) ? [...fallback] : { ...fallback };
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function countCourseLessons(course) {
  return (course?.modules || []).reduce(
    (total, mod) => total + (mod.lessons?.length || 0),
    0
  );
}

const DEFAULT_PROGRESS_MAP = {
  'stud-1:course-react-19': ['les-r1-1', 'les-r1-2'],
  'stud-1:course-tailwind-ui': ['les-t1-1'],
};

export const studentService = {
  async getAllStudents() {
    if (!USE_MOCK) {
      const response = await fetch(`${API_BASE_URL}/students`);
      if (!response.ok) throw new Error('Failed to load students.');
      return response.json();
    }
    return INITIAL_STUDENTS;
  },

  async getStudentById(studentId) {
    const students = await this.getAllStudents();
    const match = students.find((s) => s.id === studentId);
    if (!match) throw new Error('Student not found.');
    return match;
  },

  getEnrollmentsForUser(user) {
    const enrollments = readStorage(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    if (!user) return [];
    const email = (user.email || '').toLowerCase();
    return enrollments.filter(
      (item) =>
        item.studentId === user.id ||
        (email && (item.studentEmail || '').toLowerCase() === email)
    );
  },

  getCompletedLessonIds(studentId, courseId) {
    const progressMap = readStorage(STORAGE_KEYS.PROGRESS, DEFAULT_PROGRESS_MAP);
    return progressMap[`${studentId}:${courseId}`] || [];
  },

  async getEnrolledCourses(user) {
    const courses = readStorage(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    const enrollments = this.getEnrollmentsForUser(user);

    return enrollments
      .map((enrollment) => {
        const course = courses.find((c) => c.id === enrollment.courseId);
        if (!course) return null;

        const completedIds = this.getCompletedLessonIds(user.id, course.id);
        const totalLessons = countCourseLessons(course);
        const computedProgress =
          totalLessons > 0
            ? Math.round((completedIds.length / totalLessons) * 100)
            : Number(enrollment.progress || 0);

        return {
          ...course,
          enrollmentId: enrollment.id,
          enrolledAt: enrollment.enrolledAt,
          completedLessonIds: completedIds,
          totalLessons,
          progress: Math.min(100, Math.max(computedProgress, 0)),
        };
      })
      .filter(Boolean);
  },

  async enrollInCourse(user, course) {
    if (!user || !course) {
      throw new Error('User and course are required to enroll.');
    }

    if (!USE_MOCK) {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const response = await fetch(`${API_BASE_URL}/enrollments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ courseId: course.id }),
      });
      if (!response.ok) throw new Error('Enrollment failed.');
      return response.json();
    }

    const enrollments = readStorage(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    const existing = enrollments.find(
      (item) =>
        item.courseId === course.id &&
        (item.studentId === user.id ||
          (item.studentEmail || '').toLowerCase() === (user.email || '').toLowerCase())
    );

    if (existing) {
      return existing;
    }

    const newEnrollment = {
      id: `enr-${Date.now()}`,
      studentId: user.id,
      studentName: user.name,
      studentEmail: user.email,
      courseId: course.id,
      courseTitle: course.title,
      enrolledAt: new Date().toISOString(),
      progress: 0,
      amount: Number(course.price || 0),
      status: 'active',
    };

    writeStorage(STORAGE_KEYS.ENROLLMENTS, [newEnrollment, ...enrollments]);

    // Sync course enrolledCount
    const courses = readStorage(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    const updatedCourses = courses.map((c) =>
      c.id === course.id
        ? { ...c, enrolledCount: Number(c.enrolledCount || 0) + 1 }
        : c
    );
    writeStorage(STORAGE_KEYS.COURSES, updatedCourses);

    return newEnrollment;
  },

  async toggleLessonCompletion(user, course, lessonId) {
    if (!user || !course || !lessonId) return [];

    const progressMap = readStorage(STORAGE_KEYS.PROGRESS, DEFAULT_PROGRESS_MAP);
    const key = `${user.id}:${course.id}`;
    const currentIds = progressMap[key] || [];
    const exists = currentIds.includes(lessonId);

    const nextIds = exists
      ? currentIds.filter((id) => id !== lessonId)
      : [...currentIds, lessonId];

    progressMap[key] = nextIds;
    writeStorage(STORAGE_KEYS.PROGRESS, progressMap);

    const totalLessons = countCourseLessons(course);
    const nextProgress =
      totalLessons > 0 ? Math.round((nextIds.length / totalLessons) * 100) : 0;

    // Sync enrollment record progress & status
    const enrollments = readStorage(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    const updatedEnrollments = enrollments.map((item) => {
      if (
        item.courseId === course.id &&
        (item.studentId === user.id ||
          (item.studentEmail || '').toLowerCase() === (user.email || '').toLowerCase())
      ) {
        return {
          ...item,
          progress: nextProgress,
          status: nextProgress >= 100 ? 'completed' : 'active',
        };
      }
      return item;
    });
    writeStorage(STORAGE_KEYS.ENROLLMENTS, updatedEnrollments);

    return { completedLessonIds: nextIds, progress: nextProgress };
  },
};