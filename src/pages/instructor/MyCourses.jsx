import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, LayoutGrid, Plus, RefreshCw, Table2 } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import SearchBar from '@/components/common/SearchBar';
import CourseCard from '@/components/courses/CourseCard';
import CourseTable from '@/components/courses/CourseTable';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import useCourses, { filterAndSortCourses } from '@/hooks/useCourses';
import { COURSE_CATEGORIES } from '@/utils/constants';

const COURSES_PAGE_SIZE = 6;

export default function MyCourses() {
  const { courses, isLoading, error, refreshCourses, deleteCourse } = useCourses();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredCourses = useMemo(
    () => filterAndSortCourses(courses, { query, category, status, sortBy }),
    [courses, query, category, status, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / COURSES_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCourses = filteredCourses.slice(
    (safePage - 1) * COURSES_PAGE_SIZE,
    safePage * COURSES_PAGE_SIZE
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
    setStatus('all');
    setSortBy('newest');
    setCurrentPage(1);
    setSearchParams({});
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;
    setIsDeleting(true);
    try {
      await deleteCourse(courseToDelete.id);
      setCourseToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="My Courses"
        subtitle="Manage your published courses, drafts, pricing, and lesson curriculum."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'My Courses' },
        ]}
        actions={
          <Link to="/instructor/courses/create">
            <Button variant="primary" leftIcon={<Plus size={16} />}>
              Create Course
            </Button>
          </Link>
        }
      />

      {/* Filter & View Controls */}
      <section aria-label="Course filters" className="edu-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchBar
            value={query}
            onChange={handleQueryChange}
            placeholder="Search courses by title or keyword..."
            ariaLabel="Search instructor courses"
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
              aria-label="Filter by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <select
              aria-label="Sort courses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="newest">Recently Updated</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="title">Title (A–Z)</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>

            <div className="inline-flex rounded-[10px] border border-border bg-background p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={[
                  'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  viewMode === 'grid'
                    ? 'bg-primary text-white'
                    : 'text-text-secondary hover:text-heading',
                ].join(' ')}
              >
                <LayoutGrid size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={[
                  'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  viewMode === 'table'
                    ? 'bg-primary text-white'
                    : 'text-text-secondary hover:text-heading',
                ].join(' ')}
              >
                <Table2 size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Course List States */}
      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading your courses..." />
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
          <p className="text-base font-semibold text-heading">No matching courses found</p>
          <p className="text-sm text-text-secondary">
            Reset your filters or create a new course to get started.
          </p>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleResetFilters}>
              Reset Filters
            </Button>
            <Link to="/instructor/courses/create">
              <Button variant="primary" leftIcon={<Plus size={15} />}>
                Create Course
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {paginatedCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  mode="instructor"
                  onDelete={setCourseToDelete}
                />
              ))}
            </div>
          ) : (
            <CourseTable courses={paginatedCourses} onDelete={setCourseToDelete} />
          )}

          <div className="edu-card px-5 py-4">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredCourses.length}
              pageSize={COURSES_PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(courseToDelete)}
        onClose={() => !isDeleting && setCourseToDelete(null)}
        title="Delete Course"
        description="This action permanently removes the course and its lessons from your catalog."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              disabled={isDeleting}
              onClick={() => setCourseToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? 'Deleting...' : 'Delete Course'}
            </Button>
          </>
        }
      >
        <p>
          Are you sure you want to delete{' '}
          <span className="font-semibold text-heading">{courseToDelete?.title}</span>?
        </p>
      </Modal>
    </DashboardLayout>
  );
}