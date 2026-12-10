import { INITIAL_COURSES } from '@/data/courses';
import { DASHBOARD_GROWTH, ENROLLMENT_TRENDS } from '@/data/dashboardStats';
import { INITIAL_ENROLLMENTS } from '@/data/enrollments';
import { INITIAL_STUDENTS } from '@/data/students';
import { STORAGE_KEYS } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

function readCollection(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function truncateLabel(text, maxLength = 16) {
  if (!text) return '';
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

export const analyticsService = {
  async getInstructorDashboardData() {
    if (!USE_MOCK) {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const response = await fetch(`${API_BASE_URL}/analytics/instructor`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!response.ok) {
        throw new Error('Failed to load instructor analytics.');
      }
      return response.json();
    }

    const courses = readCollection(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    const students = INITIAL_STUDENTS;
    const enrollments = readCollection(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);

    const publishedCourses = courses.filter((course) => course.status === 'published');
    const totalEnrollments = courses.reduce(
      (sum, course) => sum + Number(course.enrolledCount || 0),
      0
    );

    const ratedCourses = courses.filter((course) => Number(course.rating) > 0);
    const averageRating =
      ratedCourses.length > 0
        ? Number(
            (
              ratedCourses.reduce((sum, course) => sum + Number(course.rating), 0) /
              ratedCourses.length
            ).toFixed(1)
          )
        : 0;

    // Combine base student roster with any newly created live enrollment records
    const uniqueStudentEmails = new Set([
      ...students.map((s) => s.email.toLowerCase()),
      ...enrollments.map((e) => (e.studentEmail || '').toLowerCase()).filter(Boolean),
    ]);

    const coursePerformance = courses.map((course) => ({
      id: course.id,
      name: truncateLabel(course.title, 18),
      fullTitle: course.title,
      enrollments: Number(course.enrolledCount || 0),
      completionRate: Number(course.completionRate || 0),
      rating: Number(course.rating || 0),
    }));

    const popularCourses = [...courses]
      .sort((a, b) => Number(b.enrolledCount || 0) - Number(a.enrolledCount || 0))
      .slice(0, 4);

    const recentEnrollments = [...enrollments]
      .sort((a, b) => new Date(b.enrolledAt) - new Date(a.enrolledAt))
      .slice(0, 5);

    return {
      stats: {
        totalCourses: courses.length,
        publishedCourses: publishedCourses.length,
        totalStudents: Math.max(uniqueStudentEmails.size, totalEnrollments > 0 ? 1040 + uniqueStudentEmails.size : 0),
        activeRosterCount: uniqueStudentEmails.size,
        totalEnrollments,
        averageRating,
        growth: DASHBOARD_GROWTH,
      },
      enrollmentTrends: ENROLLMENT_TRENDS,
      coursePerformance,
      popularCourses,
      recentEnrollments,
    };
  },
};