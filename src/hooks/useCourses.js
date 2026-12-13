import { useCallback, useEffect, useState } from 'react';
import { courseService } from '@/services/courseService';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { STORAGE_KEYS } from '@/utils/constants';

export function filterAndSortCourses(
  courses = [],
  { query = '', category = 'all', level = 'all', status = 'all', sortBy = 'newest' } = {}
) {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = courses.filter((course) => {
    const matchesQuery =
      !normalizedQuery ||
      course.title?.toLowerCase().includes(normalizedQuery) ||
      course.description?.toLowerCase().includes(normalizedQuery) ||
      course.category?.toLowerCase().includes(normalizedQuery);

    const matchesCategory = category === 'all' || course.category === category;
    const matchesLevel = level === 'all' || course.level === level;
    const matchesStatus = status === 'all' || course.status === status;

    return matchesQuery && matchesCategory && matchesLevel && matchesStatus;
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return Number(b.enrolledCount || 0) - Number(a.enrolledCount || 0);
      case 'rating':
        return Number(b.rating || 0) - Number(a.rating || 0);
      case 'price-low':
        return Number(a.price || 0) - Number(b.price || 0);
      case 'price-high':
        return Number(b.price || 0) - Number(a.price || 0);
      case 'title':
        return (a.title || '').localeCompare(b.title || '');
      case 'newest':
      default:
        return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
    }
  });
}

export function useCourses() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCourses = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setIsLoading(true);
    }
    setError('');
    try {
      const data = await courseService.getCourses();
      setCourses(data);
    } catch (err) {
      setError(err.message || 'Unable to load courses.');
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchCourses();

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEYS.COURSES) {
        fetchCourses({ silent: true });
      }
    };

    const handleLiveSync = () => {
      fetchCourses({ silent: true });
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleLiveSync);
    window.addEventListener(LIVE_SYNC_EVENT, handleLiveSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleLiveSync);
      window.removeEventListener(LIVE_SYNC_EVENT, handleLiveSync);
    };
  }, [fetchCourses]);

  const createCourse = useCallback(async (payload, instructor) => {
    const created = await courseService.createCourse(payload, instructor);
    setCourses((prev) =>
      prev.some((item) => item.id === created.id) ? prev : [created, ...prev]
    );
    return created;
  }, []);

  const updateCourse = useCallback(async (courseId, updates) => {
    const updated = await courseService.updateCourse(courseId, updates);
    setCourses((prev) => prev.map((item) => (item.id === courseId ? updated : item)));
    return updated;
  }, []);

  const deleteCourse = useCallback(async (courseId) => {
    await courseService.deleteCourse(courseId);
    setCourses((prev) => prev.filter((item) => item.id !== courseId));
  }, []);

  return {
    courses,
    isLoading,
    error,
    refreshCourses: fetchCourses,
    createCourse,
    updateCourse,
    deleteCourse,
  };
}

export default useCourses;