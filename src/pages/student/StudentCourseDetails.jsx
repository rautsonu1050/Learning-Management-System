import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { courseService } from '@/services/courseService';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { studentService } from '@/services/studentService';
import { formatCurrency, formatNumber } from '@/utils/formatDate';

export default function StudentCourseDetails() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [completedIds, setCompletedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [error, setError] = useState('');

  const loadCourseDetails = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setIsLoading(true);
      }
      setError('');
      try {
        const [result, enrolledList] = await Promise.all([
          courseService.getCourseById(courseId),
          user ? studentService.getEnrolledCourses(user) : [],
        ]);
        setCourse(result);

        const matched = enrolledList.find((item) => item.id === courseId);
        setIsEnrolled(Boolean(matched));
        setCompletedIds(matched?.completedLessonIds || []);
      } catch (err) {
        setError(err.message || 'Course not found.');
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [courseId, user]
  );

  useEffect(() => {
    loadCourseDetails();
    const handleSync = () => loadCourseDetails({ silent: true });
    window.addEventListener(LIVE_SYNC_EVENT, handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(LIVE_SYNC_EVENT, handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [loadCourseDetails]);

  const handleEnroll = async () => {
    if (!user || !course) return;
    setIsEnrolling(true);
    try {
      await studentService.enrollInCourse(user, course);
      setIsEnrolled(true);
    } finally {
      setIsEnrolling(false);
    }
  };

  const totalLessons =
    course?.modules?.reduce((sum, mod) => sum + (mod.lessons?.length || 0), 0) || 0;

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title={course?.title || 'Course Details'}
        subtitle={
          course
            ? `Taught by ${course.instructorName} · ${course.category} · ${course.level}`
            : 'Review syllabus and enroll'
        }
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'Browse Courses', to: '/student/courses' },
          { label: course?.title || 'Details' },
        ]}
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading course details..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-base font-semibold text-heading">{error}</p>
          <Link to="/student/courses">
            <Button variant="outline">Back to Catalog</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="edu-card grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
            <div className="overflow-hidden rounded-[12px] border border-border bg-sidebar">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="aspect-video h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-2">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-[#EEF2FF] px-3 py-0.5 text-xs font-semibold text-primary">
                    {course.level}
                  </span>
                  {isEnrolled && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-semibold text-[#15803D]">
                      <UserCheck size={13} aria-hidden="true" />
                      <span>Enrolled</span>
                    </span>
                  )}
                  <span className="ml-auto text-lg font-bold text-heading">
                    {course.price > 0 ? formatCurrency(course.price) : 'Free'}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-text-primary">
                  {course.description}
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen size={14} className="text-primary" aria-hidden="true" />
                    <span>{totalLessons} lessons</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} className="text-secondary" aria-hidden="true" />
                    <span>{course.duration}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={14} className="text-info" aria-hidden="true" />
                    <span>{formatNumber(course.enrolledCount)} enrolled</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Star size={14} className="text-warning" aria-hidden="true" />
                    <span className="font-semibold text-heading">
                      {course.rating > 0 ? `${course.rating} (${course.reviewsCount})` : 'New'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                {isEnrolled ? (
                  <>
                    <Button
                      variant="primary"
                      leftIcon={<PlayCircle size={16} />}
                      onClick={() => navigate(`/student/courses/${course.id}/learn`)}
                    >
                      Continue Learning
                    </Button>
                    <Link to={`/student/courses/${course.id}/quiz`}>
                      <Button variant="outline">Take Course Quiz</Button>
                    </Link>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    isLoading={isEnrolling}
                    onClick={handleEnroll}
                  >
                    {isEnrolling ? 'Enrolling...' : 'Enroll in Course'}
                  </Button>
                )}
              </div>
            </div>
          </section>

          <section className="edu-card space-y-4 p-6">
            <div>
              <h2 className="text-base font-semibold text-heading">Course Syllabus</h2>
              <p className="text-sm text-text-secondary">
                {course.modules?.length || 0} modules &middot; {totalLessons} lessons
              </p>
            </div>

            <div className="space-y-4">
              {(course.modules || []).map((mod) => (
                <div
                  key={mod.id}
                  className="overflow-hidden rounded-[12px] border border-border"
                >
                  <div className="flex items-center justify-between bg-background px-4 py-3">
                    <h3 className="text-sm font-semibold text-heading">{mod.title}</h3>
                    <span className="text-xs text-text-secondary">
                      {mod.lessons?.length || 0} lessons
                    </span>
                  </div>

                  <ul className="divide-y divide-border bg-surface">
                    {(mod.lessons || []).map((lesson) => {
                      const isDone = completedIds.includes(lesson.id);
                      return (
                        <li
                          key={lesson.id}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                        >
                          <div className="flex items-center gap-2.5">
                            {isDone ? (
                              <CheckCircle2
                                size={16}
                                className="shrink-0 text-success"
                                aria-hidden="true"
                              />
                            ) : isEnrolled ? (
                              <PlayCircle
                                size={16}
                                className="shrink-0 text-primary"
                                aria-hidden="true"
                              />
                            ) : (
                              <Lock
                                size={15}
                                className="shrink-0 text-text-muted"
                                aria-hidden="true"
                              />
                            )}
                            <span className="font-medium text-heading">{lesson.title}</span>
                          </div>

                          <span className="text-xs tabular-nums text-text-secondary">
                            {lesson.duration}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}