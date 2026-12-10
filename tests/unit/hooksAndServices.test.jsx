import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import { INITIAL_COURSES } from '@/data/courses';
import useAuth from '@/hooks/useAuth';
import useCourses, { filterAndSortCourses } from '@/hooks/useCourses';
import { courseService } from '@/services/courseService';
import { studentService } from '@/services/studentService';

describe('filterAndSortCourses & useCourses', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('filters by query, category, level, and status, and sorts by rating', () => {
    const filtered = filterAndSortCourses(INITIAL_COURSES, {
      query: 'react',
      category: 'Web Development',
      level: 'Intermediate',
      status: 'published',
      sortBy: 'rating',
    });

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('course-react-19');
  });

  it('loads and mutates courses via useCourses hook', async () => {
    const { result } = renderHook(() => useCourses());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const initialCount = result.current.courses.length;
    expect(initialCount).toBeGreaterThan(0);

    await act(async () => {
      await result.current.createCourse({
        title: 'Vitest Testing Bootcamp',
        category: 'Web Development',
        level: 'Beginner',
        price: 39,
        duration: '5h 00m',
        status: 'published',
        description: 'Learn unit, component, and integration testing with Vitest.',
      });
    });

    expect(result.current.courses).toHaveLength(initialCount + 1);
    expect(result.current.courses[0].title).toBe('Vitest Testing Bootcamp');
  });
});

describe('useAuth & service persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('throws when useAuth is called outside AuthProvider', () => {
    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used within an AuthProvider.'
    );
  });

  it('provides auth state inside AuthProvider', async () => {
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('supports course CRUD and student enrollment tracking', async () => {
    const created = await courseService.createCourse({
      title: 'Playwright E2E Mastery',
      category: 'Web Development',
      level: 'Intermediate',
      price: 49,
      duration: '6h 15m',
      status: 'published',
      description: 'Write reliable end-to-end browser tests with Playwright.',
    });

    const updated = await courseService.updateCourse(created.id, { price: 59 });
    expect(updated.price).toBe(59);

    const student = { id: 'stud-test', name: 'Test Student', email: 'test@edulearn.com' };
    await studentService.enrollInCourse(student, updated);
    const enrolled = await studentService.getEnrolledCourses(student);
    expect(enrolled.some((c) => c.id === updated.id)).toBe(true);

    await courseService.deleteCourse(created.id);
    await expect(courseService.getCourseById(created.id)).rejects.toThrow('Course not found.');
  });
});