import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import QuizForm from '@/components/quizzes/QuizForm';
import useCourses from '@/hooks/useCourses';
import { quizService } from '@/services/quizService';

export default function CreateQuiz() {
  const { quizId } = useParams();
  const isEditMode = Boolean(quizId);
  const { courses, isLoading: coursesLoading } = useCourses();
  const navigate = useNavigate();

  const [existingQuiz, setExistingQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(isEditMode);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!quizId) return;
    setQuizLoading(true);
    quizService
      .getQuizById(quizId)
      .then((data) => setExistingQuiz(data))
      .catch((err) => setSubmitError(err.message || 'Unable to load quiz.'))
      .finally(() => setQuizLoading(false));
  }, [quizId]);

  const handleSaveQuiz = async (values) => {
    setSubmitError('');
    try {
      if (isEditMode) {
        await quizService.updateQuiz(quizId, values);
      } else {
        await quizService.createQuiz(values);
      }
      navigate('/instructor/quizzes', { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Unable to save quiz.');
    }
  };

  const isLoading = coursesLoading || quizLoading;

  return (
    <DashboardLayout>
      <PageHeader
        title={isEditMode ? 'Edit Quiz' : 'Create Quiz'}
        subtitle="Build or update a graded multiple-choice assessment linked to one of your courses."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Quizzes', to: '/instructor/quizzes' },
          { label: isEditMode ? 'Edit Quiz' : 'Create Quiz' },
        ]}
      />

      {submitError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]"
        >
          <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading quiz editor..." />
        </div>
      ) : (
        <section className="edu-card p-6">
          <QuizForm
            courses={courses}
            initialValues={existingQuiz}
            onSubmit={handleSaveQuiz}
            onCancel={() => navigate('/instructor/quizzes')}
          />
        </section>
      )}
    </DashboardLayout>
  );
}