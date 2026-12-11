import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  PlayCircle,
} from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CertificateModal from '@/components/courses/CertificateModal';
import CustomYouTubePlayer, {
  extractYouTubeVideoId,
} from '@/components/courses/CustomYouTubePlayer';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { courseService } from '@/services/courseService';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { quizService } from '@/services/quizService';
import { studentService } from '@/services/studentService';

const AUTO_COMPLETE_PERCENT = 90;

export default function VideoLesson() {
  const { courseId } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [courseQuiz, setCourseQuiz] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState('');
  const [completedIds, setCompletedIds] = useState([]);
  const [watchedPercent, setWatchedPercent] = useState(0);
  const [autoCompleteBanner, setAutoCompleteBanner] = useState('');
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const completedIdsRef = useRef([]);
  const autoCompletingRef = useRef(new Set());

  useEffect(() => {
    completedIdsRef.current = completedIds;
  }, [completedIds]);

  const loadCoursePlayer = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setIsLoading(true);
      }
      setError('');
      try {
        const [loadedCourse, linkedQuiz, enrolledList] = await Promise.all([
          courseService.getCourseById(courseId),
          quizService.getQuizByCourseId(courseId),
          user ? studentService.getEnrolledCourses(user) : [],
        ]);
        setCourse(loadedCourse);
        setCourseQuiz(linkedQuiz);

        const firstLesson = loadedCourse.modules?.[0]?.lessons?.[0];
        if (firstLesson) {
          setActiveLessonId((prev) => prev || firstLesson.id);
        }

        const matched = enrolledList.find((item) => item.id === courseId);
        setCompletedIds(matched?.completedLessonIds || []);
      } catch (err) {
        setError(err.message || 'Unable to load course lessons.');
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [courseId, user]
  );

  useEffect(() => {
    loadCoursePlayer();
    const handleSync = () => loadCoursePlayer({ silent: true });
    window.addEventListener(LIVE_SYNC_EVENT, handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(LIVE_SYNC_EVENT, handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('storage', handleSync);
    };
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

  useEffect(() => {
    setWatchedPercent(0);
    setAutoCompleteBanner('');
  }, [activeLesson?.id]);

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
    const nextIds = result.completedLessonIds || [];
    setCompletedIds(nextIds);
    if (!nextIds.includes(activeLesson.id)) {
      autoCompletingRef.current.delete(activeLesson.id);
    }
  };

  const handleAutoComplete = useCallback(
    async (lesson) => {
      if (!user || !course || !lesson?.id) return;
      if (
        completedIdsRef.current.includes(lesson.id) ||
        autoCompletingRef.current.has(lesson.id)
      ) {
        return;
      }

      autoCompletingRef.current.add(lesson.id);
      try {
        const result = await studentService.toggleLessonCompletion(
          user,
          course,
          lesson.id
        );
        setCompletedIds(result.completedLessonIds || []);
        setAutoCompleteBanner(`"${lesson.title}" automatically marked as complete!`);
      } catch {
        autoCompletingRef.current.delete(lesson.id);
      }
    },
    [user, course]
  );

  const handleHtml5TimeUpdate = (event) => {
    const video = event.currentTarget;
    if (!video.duration || !activeLesson) return;
    const percent = Math.min(100, Math.round((video.currentTime / video.duration) * 100));
    setWatchedPercent((prev) => Math.max(prev, percent));
    if (percent >= AUTO_COMPLETE_PERCENT) {
      handleAutoComplete(activeLesson);
    }
  };

  const isCurrentCompleted = activeLesson
    ? completedIds.includes(activeLesson.id)
    : false;
  const youtubeVideoId = activeLesson?.videoUrl
    ? extractYouTubeVideoId(activeLesson.videoUrl)
    : null;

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

      {autoCompleteBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[10px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-sm text-[#15803D]"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
            <span>{autoCompleteBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setAutoCompleteBanner('')}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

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
          <div className="space-y-5 xl:col-span-8">
            <div className="edu-card overflow-hidden">
              {activeLesson.videoUrl ? (
                youtubeVideoId ? (
                  <CustomYouTubePlayer
                    key={`${activeLesson.id}-${youtubeVideoId}`}
                    videoId={youtubeVideoId}
                    title={activeLesson.title}
                    completionThreshold={AUTO_COMPLETE_PERCENT}
                    onProgress={({ percent }) =>
                      setWatchedPercent((prev) => Math.max(prev, percent))
                    }
                    onAutoComplete={() => handleAutoComplete(activeLesson)}
                  />
                ) : (
                  <video
                    key={`${activeLesson.id}-${activeLesson.videoUrl}`}
                    src={activeLesson.videoUrl}
                    controls
                    controlsList="nodownload"
                    preload="metadata"
                    onTimeUpdate={handleHtml5TimeUpdate}
                    onEnded={() => {
                      setWatchedPercent(100);
                      handleAutoComplete(activeLesson);
                    }}
                    className="aspect-video w-full bg-black"
                  />
                )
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
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                        {activeLesson.moduleTitle}
                      </p>
                      {activeLesson.videoUrl && !isCurrentCompleted && (
                        <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-text-secondary">
                          Watched: {watchedPercent}% (auto-completes at {AUTO_COMPLETE_PERCENT}%)
                        </span>
                      )}
                    </div>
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

              {progressPercent >= 100 && (
                <Button
                  size="sm"
                  variant="primary"
                  fullWidth
                  leftIcon={<Award size={15} />}
                  onClick={() => setIsCertificateOpen(true)}
                >
                  Download Certificate
                </Button>
              )}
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

      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        course={course}
        studentName={user?.name}
        studentId={user?.id}
      />
    </DashboardLayout>
  );
}