import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import QuizForm from '@/components/quizzes/QuizForm';
import useCourses from '@/hooks/useCourses';
import { quizService } from '@/services/quizService';

export default function CreateQuiz() {
  const { courses, isLoading } = useCourses();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState('');

  const handleCreateQuiz = async (values) => {
    setSubmitError('');
    try {
      await quizService.createQuiz(values);
      navigate('/instructor/quizzes', { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Unable to save quiz.');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Create Quiz"
        subtitle="Build a graded multiple-choice assessment linked to one of your courses."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Quizzes', to: '/instructor/quizzes' },
          { label: 'Create Quiz' },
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
          <LoadingSpinner size="lg" showLabel label="Loading courses..." />
        </div>
      ) : (
        <section className="edu-card p-6">
          <QuizForm
            courses={courses}
            onSubmit={handleCreateQuiz}
            onCancel={() => navigate('/instructor/quizzes')}
          />
        </section>
      )}
    </DashboardLayout>
  );
}