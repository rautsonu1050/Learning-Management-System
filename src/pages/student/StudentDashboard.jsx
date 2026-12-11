import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, CheckCircle2, Compass } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CourseCard from '@/components/courses/CourseCard';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import useCourses from '@/hooks/useCourses';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { studentService } from '@/services/studentService';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { courses, isLoading: coursesLoading, refreshCourses } = useCourses();

  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadEnrolled = useCallback(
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
    loadEnrolled();
    const handleSync = () => loadEnrolled({ silent: true });
    window.addEventListener(LIVE_SYNC_EVENT, handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(LIVE_SYNC_EVENT, handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [loadEnrolled]);

  const publishedCourses = useMemo(
    () => courses.filter((course) => course.status === 'published'),
    [courses]
  );

  const enrolledIdSet = useMemo(
    () => new Set(enrolledCourses.map((c) => c.id)),
    [enrolledCourses]
  );

  const recommendedCourses = useMemo(
    () => publishedCourses.filter((c) => !enrolledIdSet.has(c.id)).slice(0, 3),
    [publishedCourses, enrolledIdSet]
  );

  const metrics = useMemo(() => {
    const completedLessons = enrolledCourses.reduce(
      (sum, c) => sum + (c.completedLessonIds?.length || 0),
      0
    );
    const averageProgress =
      enrolledCourses.length > 0
        ? Math.round(
            enrolledCourses.reduce((sum, c) => sum + Number(c.progress || 0), 0) /
              enrolledCourses.length
          )
        : 0;

    return {
      enrolledCount: enrolledCourses.length,
      completedLessons,
      averageProgress,
      catalogCount: publishedCourses.length,
    };
  }, [enrolledCourses, publishedCourses]);

  const handleEnroll = async (course) => {
    if (!user) return;
    await studentService.enrollInCourse(user, course);
    await Promise.all([loadEnrolled(), refreshCourses()]);
  };

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title={`Welcome back, ${user?.name || 'Student'}`}
        subtitle="Continue your active courses or explore new skills across the catalog."
        actions={
          <Link to="/student/courses">
            <Button variant="primary" leftIcon={<Compass size={16} />}>
              Browse Courses
            </Button>
          </Link>
        }
      />

      {isLoading || coursesLoading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading your learning hub..." />
        </div>
      ) : (
        <>
          {/* Student KPIs */}
          <section
            aria-label="Student learning summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatsCard
              title="Enrolled Courses"
              value={metrics.enrolledCount}
              subtitle="Active learning paths"
              icon={BookOpen}
              tone="primary"
            />
            <StatsCard
              title="Lessons Completed"
              value={metrics.completedLessons}
              subtitle="Across enrolled courses"
              icon={CheckCircle2}
              tone="success"
            />
            <StatsCard
              title="Average Progress"
              value={`${metrics.averageProgress}%`}
              subtitle="Overall completion"
              icon={Award}
              tone="secondary"
            />
            <StatsCard
              title="Available Courses"
              value={metrics.catalogCount}
              subtitle="Ready to enroll"
              icon={Compass}
              tone="info"
            />
          </section>

          {/* Continue Learning */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-heading">Continue Learning</h2>
              <Link
                to="/student/my-learning"
                className="text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>

            {enrolledCourses.length === 0 ? (
              <div className="edu-card flex flex-col items-center gap-3 p-8 text-center">
                <p className="text-base font-semibold text-heading">
                  You haven&apos;t enrolled in any courses yet
                </p>
                <p className="text-sm text-text-secondary">
                  Browse the catalog below and enroll with one click to start learning.
                </p>
                <Link to="/student/courses">
                  <Button variant="primary">Explore Catalog</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {enrolledCourses.slice(0, 3).map((course) => (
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
          </section>

          {/* Recommended Courses */}
          {recommendedCourses.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-heading">
                  Recommended For You
                </h2>
                <Link
                  to="/student/courses"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Browse full catalog
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {recommendedCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    mode="student"
                    isEnrolled={false}
                    onEnroll={handleEnroll}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </DashboardLayout>
  );
}