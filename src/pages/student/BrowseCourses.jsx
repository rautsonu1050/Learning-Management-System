import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Pagination from '@/components/common/Pagination';
import SearchBar from '@/components/common/SearchBar';
import CourseCard from '@/components/courses/CourseCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import useCourses, { filterAndSortCourses } from '@/hooks/useCourses';
import { studentService } from '@/services/studentService';
import { COURSE_CATEGORIES, COURSE_LEVELS } from '@/utils/constants';

const CATALOG_PAGE_SIZE = 6;

export default function BrowseCourses() {
  const { user } = useAuth();
  const { courses, isLoading, error, refreshCourses } = useCourses();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [currentPage, setCurrentPage] = useState(1);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [enrollBanner, setEnrollBanner] = useState('');

  const loadEnrollments = useCallback(async () => {
    if (!user) {
      setEnrolledCourses([]);
      return;
    }
    const list = await studentService.getEnrolledCourses(user);
    setEnrolledCourses(list);
  }, [user]);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const enrolledMap = useMemo(() => {
    const map = new Map();
    enrolledCourses.forEach((item) => map.set(item.id, item.progress || 0));
    return map;
  }, [enrolledCourses]);

  const publishedCourses = useMemo(
    () => courses.filter((course) => course.status === 'published'),
    [courses]
  );

  const filteredCourses = useMemo(
    () => filterAndSortCourses(publishedCourses, { query, category, level, sortBy }),
    [publishedCourses, query, category, level, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / CATALOG_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCourses = filteredCourses.slice(
    (safePage - 1) * CATALOG_PAGE_SIZE,
    safePage * CATALOG_PAGE_SIZE
  );

  const handleQueryChange = (value) => {
    setQuery(value);
    setCurrentPage(1);
    if (value.trim()) {
      setSearchParams({ q: value });
    } else {
      setSearchParams({});
    }
  };

  const handleResetFilters = () => {
    setQuery('');
    setCategory('all');
    setLevel('all');
    setSortBy('popular');
    setCurrentPage(1);
    setSearchParams({});
  };

  const handleEnroll = async (course) => {
    if (!user) return;
    await studentService.enrollInCourse(user, course);
    await Promise.all([loadEnrollments(), refreshCourses()]);
    setEnrollBanner(`Enrolled in "${course.title}". You can now start watching lessons.`);
  };

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="Browse Courses"
        subtitle="Explore published courses by category, difficulty level, and rating."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'Browse Courses' },
        ]}
      />

      {enrollBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[10px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-sm text-[#15803D]"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
            <span>{enrollBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setEnrollBanner('')}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <section aria-label="Catalog filters" className="edu-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchBar
            value={query}
            onChange={handleQueryChange}
            placeholder="Search courses by title or topic..."
            ariaLabel="Search course catalog"
            className="lg:max-w-xs"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Categories</option>
              {COURSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by difficulty level"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Levels</option>
              {COURSE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort courses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading course catalog..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-sm font-medium text-heading">{error}</p>
          <Button variant="outline" leftIcon={<RefreshCw size={15} />} onClick={refreshCourses}>
            Retry
          </Button>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="edu-card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-base font-semibold text-heading">No courses match your filters</p>
          <p className="text-sm text-text-secondary">
            Try clearing your search or selecting another category.
          </p>
          <Button variant="outline" onClick={handleResetFilters}>
            Reset Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {paginatedCourses.map((course) => {
              const isEnrolled = enrolledMap.has(course.id);
              return (
                <CourseCard
                  key={course.id}
                  course={course}
                  mode="student"
                  isEnrolled={isEnrolled}
                  studentProgress={enrolledMap.get(course.id) || 0}
                  onEnroll={handleEnroll}
                />
              );
            })}
          </div>

          <div className="edu-card px-5 py-4">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredCourses.length}
              pageSize={CATALOG_PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}
    </DashboardLayout>
  );
}