import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, ClipboardCheck, Clock, HelpCircle, Target } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { quizService } from '@/services/quizService';
import { studentService } from '@/services/studentService';

export default function StudentQuizzes() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('enrolled');
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setIsLoading(true);
      }
      try {
        const [quizList, enrolled, studentAttempts] = await Promise.all([
          quizService.getQuizzes(),
          user ? studentService.getEnrolledCourses(user) : [],
          user ? quizService.getStudentAttempts(user.id) : [],
        ]);
        setQuizzes(quizList);
        setEnrolledCourses(enrolled);
        setAttempts(studentAttempts);
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [user]
  );

  useEffect(() => {
    loadData();
    const handleSync = () => loadData({ silent: true });
    window.addEventListener(LIVE_SYNC_EVENT, handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(LIVE_SYNC_EVENT, handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [loadData]);

  const enrolledCourseMap = useMemo(() => {
    const map = new Map();
    enrolledCourses.forEach((c) => map.set(c.id, c.title));
    return map;
  }, [enrolledCourses]);

  const latestAttemptByQuiz = useMemo(() => {
    const map = new Map();
    attempts.forEach((att) => {
      if (!map.has(att.quizId)) {
        map.set(att.quizId, att);
      }
    });
    return map;
  }, [attempts]);

  const visibleQuizzes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      const isEnrolledCourse = enrolledCourseMap.has(quiz.courseId);
      if (scope === 'enrolled' && !isEnrolledCourse) return false;

      const courseTitle = enrolledCourseMap.get(quiz.courseId) || '';
      return (
        !normalized ||
        quiz.title.toLowerCase().includes(normalized) ||
        courseTitle.toLowerCase().includes(normalized)
      );
    });
  }, [quizzes, enrolledCourseMap, scope, query]);

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="My Quizzes"
        subtitle="View quizzes published by your instructors, take assessments, and review scores."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'Quizzes' },
        ]}
      />

      <section className="edu-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Quiz scope filter" className="flex gap-2">
          {[
            { id: 'enrolled', label: 'My Enrolled Courses' },
            { id: 'all', label: 'All Published Quizzes' },
          ].map((tab) => {
            const active = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScope(tab.id)}
                className={[
                  'rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors',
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
          placeholder="Search quizzes..."
          ariaLabel="Search student quizzes"
          className="sm:max-w-xs"
        />
      </section>

      {isLoading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading quizzes..." />
        </div>
      ) : visibleQuizzes.length === 0 ? (
        <div className="edu-card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-base font-semibold text-heading">No quizzes available yet</p>
          <p className="text-sm text-text-secondary">
            Enroll in a course or switch to &ldquo;All Published Quizzes&rdquo; to explore assessments.
          </p>
          <Link to="/student/courses">
            <Button variant="primary">Browse Courses</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleQuizzes.map((quiz) => {
            const latestAttempt = latestAttemptByQuiz.get(quiz.id);
            const courseTitle = enrolledCourseMap.get(quiz.courseId) || 'Course Assessment';
            return (
              <article
                key={quiz.id}
                className="edu-card flex h-full flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5F3FF] text-secondary">
                      <ClipboardCheck size={20} aria-hidden="true" />
                    </div>
                    {latestAttempt && (
                      <span
                        className={[
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                          latestAttempt.passed
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]',
                        ].join(' ')}
                      >
                        <Award size={12} aria-hidden="true" />
                        <span>Best: {latestAttempt.percentage}%</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-medium text-primary">{courseTitle}</p>
                    <h2 className="mt-0.5 text-base font-semibold text-heading">
                      {quiz.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle size={13} className="text-primary" aria-hidden="true" />
                      <span>{quiz.questions?.length || 0} questions</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Target size={13} className="text-success" aria-hidden="true" />
                      <span>Pass: {quiz.passingScore}%</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} className="text-warning" aria-hidden="true" />
                      <span>{quiz.timeLimitMinutes} min</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-border pt-4">
                  <Link to={`/student/quizzes/${quiz.id}`} className="flex-1">
                    <Button size="sm" variant="primary" fullWidth>
                      {latestAttempt ? 'Retake Quiz' : 'Start Quiz'}
                    </Button>
                  </Link>
                  {latestAttempt && (
                    <Link to={`/student/quiz-results/${latestAttempt.id}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<CheckCircle2 size={14} />}
                      >
                        Result
                      </Button>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}