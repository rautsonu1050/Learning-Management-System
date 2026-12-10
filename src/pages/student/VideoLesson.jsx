import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  PlayCircle,
} from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { courseService } from '@/services/courseService';
import { quizService } from '@/services/quizService';
import { studentService } from '@/services/studentService';

export default function VideoLesson() {
  const { courseId } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [courseQuiz, setCourseQuiz] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState('');
  const [completedIds, setCompletedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCoursePlayer = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [loadedCourse, linkedQuiz] = await Promise.all([
        courseService.getCourseById(courseId),
        quizService.getQuizByCourseId(courseId),
      ]);
      setCourse(loadedCourse);
      setCourseQuiz(linkedQuiz);

      const firstLesson = loadedCourse.modules?.[0]?.lessons?.[0];
      if (firstLesson) {
        setActiveLessonId((prev) => prev || firstLesson.id);
      }

      if (user) {
        setCompletedIds(studentService.getCompletedLessonIds(user.id, courseId));
      }
    } catch (err) {
      setError(err.message || 'Unable to load course lessons.');
    } finally {
      setIsLoading(false);
    }
  }, [courseId, user]);

  useEffect(() => {
    loadCoursePlayer();
  }, [loadCoursePlayer]);

  const orderedLessons = useMemo(() => {
    if (!course?.modules) return [];
    return course.modules.flatMap((mod) =>
      (mod.lessons || []).map((les) => ({ ...les, moduleTitle: mod.title }))
    );
  }, [course]);

  const activeIndex = orderedLessons.findIndex((les) => les.id === activeLessonId);
  const activeLesson =
    activeIndex >= 0 ? orderedLessons[activeIndex] : orderedLessons[0] || null;

  const progressPercent =
    orderedLessons.length > 0
      ? Math.round((completedIds.length / orderedLessons.length) * 100)
      : 0;

  const handleToggleComplete = async () => {
    if (!user || !course || !activeLesson) return;
    const result = await studentService.toggleLessonCompletion(
      user,
      course,
      activeLesson.id
    );
    setCompletedIds(result.completedLessonIds);
  };

  const isCurrentCompleted = activeLesson
    ? completedIds.includes(activeLesson.id)
    : false;

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title={course?.title || 'Course Player'}
        subtitle={
          activeLesson
            ? `${activeLesson.moduleTitle} · ${activeLesson.title}`
            : 'Watch lessons and track completion'
        }
        breadcrumbs={[
          { label: 'My Learning', to: '/student/my-learning' },
          { label: course?.title || 'Course', to: `/student/courses/${courseId}` },
          { label: 'Learn' },
        ]}
        actions={
          courseQuiz && (
            <Link to={`/student/courses/${courseId}/quiz`}>
              <Button variant="secondary" leftIcon={<ClipboardCheck size={16} />}>
                Take Course Quiz
              </Button>
            </Link>
          )
        }
      />

      {isLoading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading course player..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-base font-semibold text-heading">{error}</p>
          <Link to="/student/my-learning">
            <Button variant="outline">Back to My Learning</Button>
          </Link>
        </div>
      ) : !activeLesson ? (
        <div className="edu-card p-8 text-center text-sm text-text-secondary">
          No lessons have been published in this course yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Video Player & Controls */}
          <div className="space-y-5 xl:col-span-8">
            <div className="edu-card overflow-hidden">
              {activeLesson.videoUrl ? (
                <video
                  key={activeLesson.id}
                  src={activeLesson.videoUrl}
                  controls
                  preload="metadata"
                  className="aspect-video w-full bg-black"
                />
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-sidebar text-white">
                  <PlayCircle size={40} className="text-primary" aria-hidden="true" />
                  <p className="text-sm text-[#CBD5E1]">
                    Reading / Text Lesson — No video file attached
                  </p>
                </div>
              )}

              <div className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {activeLesson.moduleTitle}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-heading">
                      {activeLesson.title}
                    </h2>
                  </div>

                  <Button
                    variant={isCurrentCompleted ? 'outline' : 'primary'}
                    leftIcon={<CheckCircle2 size={16} />}
                    onClick={handleToggleComplete}
                  >
                    {isCurrentCompleted ? 'Completed' : 'Mark as Complete'}
                  </Button>
                </div>

                {activeLesson.summary && (
                  <p className="text-sm leading-relaxed text-text-primary">
                    {activeLesson.summary}
                  </p>
                )}

                {activeLesson.resourceName && (
                  <div className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-background px-4 py-3 text-sm">
                    <div className="flex items-center gap-2.5 text-heading">
                      <FileText size={16} className="text-primary" aria-hidden="true" />
                      <span className="font-medium">{activeLesson.resourceName}</span>
                    </div>
                    <span className="text-xs font-medium text-text-secondary">
                      Course Resource
                    </span>
                  </div>
                )}

                {/* Previous / Next Navigation */}
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={activeIndex <= 0}
                    leftIcon={<ChevronLeft size={15} />}
                    onClick={() =>
                      setActiveLessonId(orderedLessons[activeIndex - 1]?.id)
                    }
                  >
                    Previous
                  </Button>

                  <span className="text-xs text-text-secondary">
                    Lesson {activeIndex + 1} of {orderedLessons.length}
                  </span>

                  <Button
                    size="sm"
                    variant="primary"
                    disabled={activeIndex >= orderedLessons.length - 1}
                    rightIcon={<ChevronRight size={15} />}
                    onClick={() =>
                      setActiveLessonId(orderedLessons[activeIndex + 1]?.id)
                    }
                  >
                    Next Lesson
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Progress & Curriculum */}
          <aside className="space-y-4 xl:col-span-4">
            <div className="edu-card space-y-3 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-heading">Course Progress</span>
                <span className="font-bold tabular-nums text-primary">
                  {progressPercent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Course completion progress"
                className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-text-secondary">
                {completedIds.length} of {orderedLessons.length} lessons completed
              </p>
            </div>

            <div className="edu-card overflow-hidden">
              <div className="border-b border-border px-5 py-3.5">
                <h3 className="text-sm font-semibold text-heading">Course Content</h3>
              </div>

              <div className="divide-y divide-border">
                {(course.modules || []).map((mod) => (
                  <div key={mod.id} className="p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      {mod.title}
                    </p>
                    <ul className="space-y-1.5">
                      {(mod.lessons || []).map((lesson) => {
                        const isActive = lesson.id === activeLesson.id;
                        const isDone = completedIds.includes(lesson.id);
                        return (
                          <li key={lesson.id}>
                            <button
                              type="button"
                              onClick={() => setActiveLessonId(lesson.id)}
                              className={[
                                'flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-xs transition-colors',
                                isActive
                                  ? 'bg-[#EEF2FF] font-semibold text-primary'
                                  : 'text-text-primary hover:bg-background',
                              ].join(' ')}
                            >
                              <span className="flex items-center gap-2 truncate">
                                {isDone ? (
                                  <CheckCircle2
                                    size={14}
                                    className="shrink-0 text-success"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <PlayCircle
                                    size={14}
                                    className="shrink-0 text-text-muted"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="truncate">{lesson.title}</span>
                              </span>
                              <span className="shrink-0 tabular-nums text-text-secondary">
                                {lesson.duration}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}