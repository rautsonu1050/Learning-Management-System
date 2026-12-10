import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { quizService } from '@/services/quizService';
import { STATUS_STYLES } from '@/utils/constants';
import { formatDate } from '@/utils/formatDate';

export default function QuizResults() {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAttempt() {
      setIsLoading(true);
      setError('');
      try {
        const result = await quizService.getAttemptById(attemptId);
        if (active) setAttempt(result);
      } catch (err) {
        if (active) setError(err.message || 'Quiz result not found.');
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadAttempt();
    return () => {
      active = false;
    };
  }, [attemptId]);

  const statusStyle = attempt?.passed ? STATUS_STYLES.completed : STATUS_STYLES.failed;

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title={attempt?.quizTitle || 'Quiz Results'}
        subtitle={
          attempt
            ? `Submitted on ${formatDate(attempt.submittedAt)}`
            : 'Review your score and answer explanations'
        }
        breadcrumbs={[
          { label: 'My Progress', to: '/student/progress' },
          { label: 'Quiz Results' },
        ]}
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading quiz results..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-base font-semibold text-heading">{error}</p>
          <Link to="/student/my-learning">
            <Button variant="outline">Back to My Learning</Button>
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Score Summary Card */}
          <section className="edu-card flex flex-col items-center justify-between gap-5 p-6 sm:flex-row">
            <div className="flex items-center gap-4">
              <div
                className={[
                  'flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px]',
                  attempt.passed
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#FEE2E2] text-[#B91C1C]',
                ].join(' ')}
              >
                <Award size={28} aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-2xl font-bold text-heading tabular-nums">
                    {attempt.percentage}%
                  </h2>
                  <span
                    style={{
                      color: statusStyle.text,
                      backgroundColor: statusStyle.bg,
                      borderColor: statusStyle.border,
                    }}
                    className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                  >
                    {attempt.passed ? 'Passed' : 'Needs Review'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-text-secondary">
                  You answered{' '}
                  <span className="font-semibold text-heading">
                    {attempt.correctCount}
                  </span>{' '}
                  out of{' '}
                  <span className="font-semibold text-heading">
                    {attempt.totalQuestions}
                  </span>{' '}
                  questions correctly.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link to={`/student/quizzes/${attempt.quizId}`}>
                <Button variant="outline" size="sm" leftIcon={<RotateCcw size={14} />}>
                  Retry Quiz
                </Button>
              </Link>
              <Link to={`/student/courses/${attempt.courseId}/learn`}>
                <Button variant="primary" size="sm">
                  Back to Course
                </Button>
              </Link>
            </div>
          </section>

          {/* Answer Breakdown */}
          <section className="space-y-4">
            <h3 className="text-base font-semibold text-heading">Answer Review</h3>
            {(attempt.breakdown || []).map((item, index) => (
              <article key={item.questionId} className="edu-card space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-heading">
                    {index + 1}. {item.prompt}
                  </p>
                  {item.isCorrect ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      <span>Correct</span>
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-semibold text-[#B91C1C]">
                      <XCircle size={13} aria-hidden="true" />
                      <span>Incorrect</span>
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-text-secondary">
                    Your answer:{' '}
                    <span
                      className={[
                        'font-semibold',
                        item.isCorrect ? 'text-[#15803D]' : 'text-[#B91C1C]',
                      ].join(' ')}
                    >
                      {item.selectedIndex !== null
                        ? item.options[item.selectedIndex]
                        : 'Not answered'}
                    </span>
                  </p>
                  {!item.isCorrect && (
                    <p className="text-text-secondary">
                      Correct answer:{' '}
                      <span className="font-semibold text-[#15803D]">
                        {item.options[item.correctIndex]}
                      </span>
                    </p>
                  )}
                </div>

                {item.explanation && (
                  <p className="rounded-[10px] bg-background p-3 text-xs leading-relaxed text-text-primary">
                    {item.explanation}
                  </p>
                )}
              </article>
            ))}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}