import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Clock,
  Edit3,
  FileText,
  Layers,
  PlayCircle,
  Star,
  Users,
} from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { courseService } from '@/services/courseService';
import { STATUS_STYLES } from '@/utils/constants';
import { formatCurrency, formatNumber, formatShortDate } from '@/utils/formatDate';

export default function CourseDetails() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    async function loadCourse() {
      setIsLoading(true);
      setError('');
      try {
        const result = await courseService.getCourseById(courseId);
        if (isActive) {
          setCourse(result);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || 'Course not found.');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadCourse();
    return () => {
      isActive = false;
    };
  }, [courseId]);

  const totalLessons =
    course?.modules?.reduce((sum, mod) => sum + (mod.lessons?.length || 0), 0) || 0;

  const statusStyle =
    course?.status === 'published' ? STATUS_STYLES.approved : STATUS_STYLES.pending;

  return (
    <DashboardLayout>
      <PageHeader
        title={course?.title || 'Course Details'}
        subtitle={
          course
            ? `${course.category} · ${course.level} · Last updated ${formatShortDate(course.updatedAt)}`
            : 'Inspect course curriculum and metrics'
        }
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'My Courses', to: '/instructor/courses' },
          { label: course?.title || 'Details' },
        ]}
        actions={
          course && (
            <>
              <Link to={`/instructor/courses/${course.id}/edit`}>
                <Button variant="outline" leftIcon={<Edit3 size={15} />}>
                  Edit Course
                </Button>
              </Link>
              <Link to={`/instructor/courses/${course.id}/lessons`}>
                <Button variant="primary" leftIcon={<Layers size={15} />}>
                  Manage Lessons
                </Button>
              </Link>
            </>
          )
        }
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading course details..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-base font-semibold text-heading">{error}</p>
          <Link to="/instructor/courses">
            <Button variant="outline">Back to My Courses</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overview Card */}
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
                  <span
                    style={{
                      color: statusStyle.text,
                      backgroundColor: statusStyle.bg,
                      borderColor: statusStyle.border,
                    }}
                    className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                  >
                    {course.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                  <span className="text-sm font-bold text-heading">
                    {course.price > 0 ? formatCurrency(course.price) : 'Free'}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-text-primary">
                  {course.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4">
                <div className="rounded-[10px] bg-background p-3">
                  <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Users size={13} className="text-primary" aria-hidden="true" />
                    <span>Students</span>
                  </p>
                  <p className="mt-1 text-lg font-bold text-heading tabular-nums">
                    {formatNumber(course.enrolledCount)}
                  </p>
                </div>

                <div className="rounded-[10px] bg-background p-3">
                  <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <BookOpen size={13} className="text-info" aria-hidden="true" />
                    <span>Lessons</span>
                  </p>
                  <p className="mt-1 text-lg font-bold text-heading tabular-nums">
                    {totalLessons}
                  </p>
                </div>

                <div className="rounded-[10px] bg-background p-3">
                  <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Clock size={13} className="text-secondary" aria-hidden="true" />
                    <span>Duration</span>
                  </p>
                  <p className="mt-1 text-lg font-bold text-heading">{course.duration}</p>
                </div>

                <div className="rounded-[10px] bg-background p-3">
                  <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Star size={13} className="text-warning" aria-hidden="true" />
                    <span>Rating</span>
                  </p>
                  <p className="mt-1 text-lg font-bold text-heading tabular-nums">
                    {course.rating > 0 ? `${course.rating} / 5` : 'No reviews'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Curriculum */}
          <section className="edu-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h2 className="text-base font-semibold text-heading">Course Curriculum</h2>
                <p className="text-sm text-text-secondary">
                  {course.modules?.length || 0} modules &middot; {totalLessons} lessons
                </p>
              </div>
              <Link to={`/instructor/courses/${course.id}/lessons`}>
                <Button size="sm" variant="outline">
                  Edit Curriculum
                </Button>
              </Link>
            </div>

            {!course.modules || course.modules.length === 0 ? (
              <p className="text-sm text-text-secondary">
                No modules added yet. Click &ldquo;Manage Lessons&rdquo; to structure this course.
              </p>
            ) : (
              <div className="space-y-4">
                {course.modules.map((mod) => (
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

                    {mod.lessons && mod.lessons.length > 0 ? (
                      <ul className="divide-y divide-border bg-surface">
                        {mod.lessons.map((lesson) => (
                          <li
                            key={lesson.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                          >
                            <div className="flex items-center gap-2.5">
                              <PlayCircle
                                size={16}
                                className="shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              <div>
                                <p className="font-medium text-heading">{lesson.title}</p>
                                {lesson.summary && (
                                  <p className="text-xs text-text-secondary">
                                    {lesson.summary}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-3 text-xs text-text-secondary">
                              {lesson.resourceName && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-background px-2 py-0.5">
                                  <FileText size={12} aria-hidden="true" />
                                  <span>{lesson.resourceName}</span>
                                </span>
                              )}
                              <span className="tabular-nums">{lesson.duration}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-4 py-3 text-xs text-text-muted">
                        No lessons in this module yet.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}