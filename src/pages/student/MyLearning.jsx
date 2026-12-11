import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import SearchBar from '@/components/common/SearchBar';
import CourseCard from '@/components/courses/CourseCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { studentService } from '@/services/studentService';

const STATUS_TABS = [
  { id: 'all', label: 'All Enrolled' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

export default function MyLearning() {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  const loadLearning = useCallback(
    async ({ silent = false } = {}) => {
      if (!user) {
        setEnrolledCourses([]);
        setIsLoading(false);
        return;
      }
      if (!silent) {
        setIsLoading(true);
      }
      try {
        const list = await studentService.getEnrolledCourses(user);
        setEnrolledCourses(list);
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [user]
  );

  useEffect(() => {
    loadLearning();
    const handleSync = () => loadLearning({ silent: true });
    window.addEventListener(LIVE_SYNC_EVENT, handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(LIVE_SYNC_EVENT, handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [loadLearning]);

  const filteredCourses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return enrolledCourses.filter((course) => {
      const matchesQuery =
        !normalized ||
        course.title.toLowerCase().includes(normalized) ||
        course.category.toLowerCase().includes(normalized);

      const isCompleted = Number(course.progress || 0) >= 100;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' && isCompleted) ||
        (statusFilter === 'in-progress' && !isCompleted);

      return matchesQuery && matchesStatus;
    });
  }, [enrolledCourses, query, statusFilter]);

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="My Learning"
        subtitle="Pick up right where you left off across your enrolled courses."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'My Learning' },
        ]}
        actions={
          <Link to="/student/courses">
            <Button variant="outline" leftIcon={<Compass size={16} />}>
              Browse More Courses
            </Button>
          </Link>
        }
      />

      <section className="edu-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter enrolled courses" className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(tab.id)}
                className={[
                  'rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  active
                    ? 'bg-primary text-white'
                    : 'bg-background text-text-secondary hover:text-heading',
                ].join(' ')}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Filter your courses..."
          ariaLabel="Filter my enrolled courses"
          className="sm:max-w-xs"
        />
      </section>

      {isLoading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading your courses..." />
        </div>
      ) : enrolledCourses.length === 0 ? (
        <div className="edu-card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-base font-semibold text-heading">No enrolled courses yet</p>
          <p className="text-sm text-text-secondary">
            Explore our catalog and enroll in your first course to start tracking progress.
          </p>
          <Link to="/student/courses">
            <Button variant="primary">Browse Courses</Button>
          </Link>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-base font-semibold text-heading">No matching courses</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              mode="student"
              isEnrolled
              studentProgress={course.progress}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}