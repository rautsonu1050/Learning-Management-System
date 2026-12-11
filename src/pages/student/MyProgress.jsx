import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, BookOpen, CheckCircle2, ClipboardCheck } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CertificateModal from '@/components/courses/CertificateModal';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { quizService } from '@/services/quizService';
import { studentService } from '@/services/studentService';
import { COLORS } from '@/utils/constants';

export default function MyProgress() {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [certificateCourse, setCertificateCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      if (!silent) {
        setIsLoading(true);
      }
      try {
        const [list, attempts] = await Promise.all([
          studentService.getEnrolledCourses(user),
          quizService.getStudentAttempts(user.id),
        ]);
        setEnrolledCourses(list);
        setQuizResults(Array.isArray(attempts) ? attempts : []);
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

  const summary = useMemo(() => {
    const totalLessonsCompleted = enrolledCourses.reduce(
      (sum, c) => sum + (c.completedLessonIds?.length || 0),
      0
    );
    const completedCourses = enrolledCourses.filter((c) => c.progress >= 100).length;
    const avgProgress =
      enrolledCourses.length > 0
        ? Math.round(
            enrolledCourses.reduce((sum, c) => sum + Number(c.progress || 0), 0) /
              enrolledCourses.length
          )
        : 0;
    const avgQuizScore =
      quizResults.length > 0
        ? Math.round(
            quizResults.reduce((sum, r) => sum + Number(r.percentage || 0), 0) /
              quizResults.length
          )
        : null;

    return {
      totalLessonsCompleted,
      completedCourses,
      avgProgress,
      avgQuizScore,
    };
  }, [enrolledCourses, quizResults]);

  const bestQuizScoreByCourse = useMemo(() => {
    const map = new Map();
    quizResults.forEach((attempt) => {
      const prev = map.get(attempt.courseId) ?? -1;
      const pct = Number(attempt.percentage ?? 0);
      if (pct > prev) {
        map.set(attempt.courseId, pct);
      }
    });
    return map;
  }, [quizResults]);

  const chartData = useMemo(
    () =>
      enrolledCourses.map((c) => ({
        name: c.title.length > 18 ? `${c.title.slice(0, 17)}…` : c.title,
        progress: c.progress,
      })),
    [enrolledCourses]
  );

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="My Progress"
        subtitle="Track lesson completion across your enrolled courses and download certificates."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'My Progress' },
        ]}
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading your progress..." />
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard
              title="Overall Completion"
              value={`${summary.avgProgress}%`}
              subtitle="Average across courses"
              icon={Award}
              tone="primary"
            />
            <StatsCard
              title="Lessons Completed"
              value={summary.totalLessonsCompleted}
              subtitle="Video & reading modules"
              icon={CheckCircle2}
              tone="success"
            />
            <StatsCard
              title="Courses Completed"
              value={summary.completedCourses}
              subtitle={`of ${enrolledCourses.length} enrolled`}
              icon={BookOpen}
              tone="info"
            />
            <StatsCard
              title="Avg Quiz Score"
              value={summary.avgQuizScore !== null ? `${summary.avgQuizScore}%` : '—'}
              subtitle={
                quizResults.length > 0
                  ? `${quizResults.length} quiz attempts`
                  : 'No quizzes taken yet'
              }
              icon={ClipboardCheck}
              tone="secondary"
            />
          </section>

          {enrolledCourses.length === 0 ? (
            <div className="edu-card flex flex-col items-center gap-3 p-10 text-center">
              <p className="text-base font-semibold text-heading">No progress data yet</p>
              <p className="text-sm text-text-secondary">
                Enroll in a course and complete lessons to see your progress analytics here.
              </p>
              <Link to="/student/courses">
                <Button variant="primary">Browse Courses</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <section className="edu-card space-y-4 p-6">
                <div>
                  <h2 className="text-base font-semibold text-heading">
                    Completion by Course
                  </h2>
                  <p className="text-sm text-text-secondary">
                    Percentage of lessons finished per enrolled course
                  </p>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke={COLORS.border}
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: COLORS.textSecondary, fontSize: 11 }}
                        axisLine={{ stroke: COLORS.border }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: COLORS.surface,
                          borderColor: COLORS.border,
                          borderRadius: '10px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar
                        dataKey="progress"
                        name="Completion %"
                        fill={COLORS.primary}
                        radius={[6, 6, 0, 0]}
                        maxBarSize={42}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="edu-card space-y-4 p-6">
                <div>
                  <h2 className="text-base font-semibold text-heading">Course Breakdown</h2>
                  <p className="text-sm text-text-secondary">
                    Resume lessons or download certificates for completed courses
                  </p>
                </div>

                <ul className="space-y-3">
                  {enrolledCourses.map((course) => (
                    <li
                      key={course.id}
                      className="rounded-[10px] border border-border bg-background/60 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-heading">
                            {course.title}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {course.completedLessonIds?.length || 0} of{' '}
                            {course.totalLessons || 0} lessons completed
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {course.progress >= 100 && (
                            <Button
                              size="sm"
                              variant="primary"
                              leftIcon={<Award size={14} />}
                              onClick={() => setCertificateCourse(course)}
                            >
                              Certificate
                            </Button>
                          )}
                          <Link to={`/student/courses/${course.id}/learn`}>
                            <Button size="sm" variant="outline">
                              {course.progress >= 100 ? 'Review' : 'Resume'}
                            </Button>
                          </Link>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div
                          role="progressbar"
                          aria-valuenow={course.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${course.title} progress`}
                          className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]"
                        >
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-xs font-semibold tabular-nums text-heading">
                          {course.progress}%
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </>
      )}

      <CertificateModal
        isOpen={Boolean(certificateCourse)}
        onClose={() => setCertificateCourse(null)}
        course={certificateCourse}
        studentName={user?.name}
        studentId={user?.id}
        score={bestQuizScoreByCourse.get(certificateCourse?.id) ?? 100}
      />
    </DashboardLayout>
  );
}