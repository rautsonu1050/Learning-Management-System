import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, Target } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { quizService } from '@/services/quizService';

export default function Quiz() {
  const { courseId, quizId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadQuiz() {
      setIsLoading(true);
      setError('');
      try {
        const result = quizId
          ? await quizService.getQuizById(quizId)
          : await quizService.getQuizByCourseId(courseId);

        if (!result) {
          throw new Error('No quiz has been published for this course yet.');
        }

        if (active) {
          setQuiz(result);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load quiz.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadQuiz();
    return () => {
      active = false;
    };
  }, [courseId, quizId]);

  const handleSelectOption = (questionId, optionIndex) => {
    setValidationError('');
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!quiz) return;

    const totalQuestions = quiz.questions?.length || 0;
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < totalQuestions) {
      setValidationError(
        `Please answer all ${totalQuestions} questions before submitting (${answeredCount} answered).`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const attempt = await quizService.submitQuizAttempt(user, quiz, answers);
      navigate(`/student/quiz-results/${attempt.id}`, { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalQuestions = quiz?.questions?.length || 0;
  const answeredCount = Object.keys(answers).length;

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title={quiz?.title || 'Course Quiz'}
        subtitle={
          quiz
            ? `${totalQuestions} questions · Pass mark ${quiz.passingScore}% · ${quiz.timeLimitMinutes} min`
            : 'Complete the assessment to test your knowledge'
        }
        breadcrumbs={[
          { label: 'My Learning', to: '/student/my-learning' },
          { label: 'Quiz' },
        ]}
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading quiz questions..." />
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
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
          {/* Quiz Summary Strip */}
          <div className="edu-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs font-medium text-text-secondary">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Target size={15} className="text-success" aria-hidden="true" />
                <span>Passing Score: {quiz.passingScore}%</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={15} className="text-warning" aria-hidden="true" />
                <span>Suggested Time: {quiz.timeLimitMinutes} min</span>
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>
                {answeredCount} of {totalQuestions} answered
              </span>
            </span>
          </div>

          {validationError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B91C1C]"
            >
              <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Questions */}
          {quiz.questions.map((question, index) => (
            <fieldset
              key={question.id}
              className="edu-card space-y-3 p-5 sm:p-6"
            >
              <legend className="text-base font-semibold text-heading">
                <span className="mr-2 text-primary">Q{index + 1}.</span>
                {question.prompt}
              </legend>

              <div className="space-y-2.5 pt-2">
                {question.options.map((optionText, optIndex) => {
                  const isSelected = answers[question.id] === optIndex;
                  const inputId = `${question.id}-opt-${optIndex}`;
                  return (
                    <label
                      key={inputId}
                      htmlFor={inputId}
                      className={[
                        'flex cursor-pointer items-center gap-3 rounded-[10px] border p-3.5 text-sm transition-colors duration-150',
                        isSelected
                          ? 'border-primary bg-[#EEF2FF]/70 font-medium text-heading'
                          : 'border-border bg-surface text-text-primary hover:bg-background',
                      ].join(' ')}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={question.id}
                        checked={isSelected}
                        onChange={() => handleSelectOption(question.id, optIndex)}
                        className="h-4 w-4 shrink-0 accent-primary"
                      />
                      <span>{optionText}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to={`/student/courses/${quiz.courseId}/learn`}>
              <Button variant="outline">Back to Lessons</Button>
            </Link>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
            </Button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}