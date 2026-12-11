import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Trash2 } from 'lucide-react';
import Button from '@/components/common/Button';
import QuestionForm from '@/components/quizzes/QuestionForm';

export default function QuizForm({
  courses = [],
  initialValues = null,
  onSubmit,
  onCancel,
}) {
  const [questions, setQuestions] = useState(initialValues?.questions || []);
  const [questionError, setQuestionError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: initialValues?.title || '',
      courseId: initialValues?.courseId || courses[0]?.id || '',
      passingScore: initialValues?.passingScore ?? 70,
      timeLimitMinutes: initialValues?.timeLimitMinutes ?? 15,
    },
  });

  useEffect(() => {
    if (initialValues) {
      setQuestions(initialValues.questions || []);
      reset({
        title: initialValues.title || '',
        courseId: initialValues.courseId || courses[0]?.id || '',
        passingScore: initialValues.passingScore ?? 70,
        timeLimitMinutes: initialValues.timeLimitMinutes ?? 15,
      });
    }
  }, [initialValues, courses, reset]);

  const handleAddQuestion = (question) => {
    setQuestionError('');
    setQuestions((prev) => [...prev, question]);
  };

  const handleRemoveQuestion = (questionId) => {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
  };

  const handleFormSubmit = async (values) => {
    if (questions.length === 0) {
      setQuestionError('Please add at least one question before creating the quiz.');
      return;
    }

    await onSubmit?.({
      ...values,
      questions,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="quiz-title"
            className="mb-1.5 block text-sm font-medium text-heading"
          >
            Quiz Title
          </label>
          <input
            id="quiz-title"
            type="text"
            placeholder="e.g., React Hooks & Context Mastery Quiz"
            aria-invalid={errors.title ? 'true' : 'false'}
            className={[
              'h-[42px] w-full rounded-[10px] border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted',
              'focus:outline-none focus:ring-2',
              errors.title
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-border focus:border-primary focus:ring-primary/20',
            ].join(' ')}
            {...register('title', {
              required: 'Quiz title is required.',
              minLength: { value: 4, message: 'Title must be at least 4 characters.' },
            })}
          />
          {errors.title && (
            <p className="mt-1 text-xs font-medium text-danger">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="quiz-course"
            className="mb-1.5 block text-sm font-medium text-heading"
          >
            Linked Course
          </label>
          <select
            id="quiz-course"
            aria-invalid={errors.courseId ? 'true' : 'false'}
            className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            {...register('courseId', { required: 'Please select a course.' })}
          >
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
          {errors.courseId && (
            <p className="mt-1 text-xs font-medium text-danger">
              {errors.courseId.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="quiz-passing"
            className="mb-1.5 block text-sm font-medium text-heading"
          >
            Passing Score (%)
          </label>
          <input
            id="quiz-passing"
            type="number"
            min="10"
            max="100"
            className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            {...register('passingScore', {
              required: 'Passing score is required.',
              min: { value: 10, message: 'Minimum 10%.' },
              max: { value: 100, message: 'Maximum 100%.' },
            })}
          />
          {errors.passingScore && (
            <p className="mt-1 text-xs font-medium text-danger">
              {errors.passingScore.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="quiz-time"
            className="mb-1.5 block text-sm font-medium text-heading"
          >
            Time Limit (minutes)
          </label>
          <input
            id="quiz-time"
            type="number"
            min="1"
            max="180"
            className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            {...register('timeLimitMinutes', {
              required: 'Time limit is required.',
              min: { value: 1, message: 'At least 1 minute.' },
            })}
          />
          {errors.timeLimitMinutes && (
            <p className="mt-1 text-xs font-medium text-danger">
              {errors.timeLimitMinutes.message}
            </p>
          )}
        </div>
      </div>

      {/* Question Builder */}
      <QuestionForm onAddQuestion={handleAddQuestion} />

      {questionError && (
        <p role="alert" className="rounded-[10px] bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-danger">
          {questionError}
        </p>
      )}

      {/* Questions List */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-heading">
          Quiz Questions ({questions.length})
        </h3>
        {questions.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-border p-4 text-xs text-text-secondary">
            No questions added yet. Use the question builder above to add at least one
            question.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {questions.map((q, index) => (
              <li
                key={q.id || index}
                className="flex items-start justify-between gap-3 rounded-[10px] border border-border bg-surface p-4"
              >
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-heading">
                    {index + 1}. {q.prompt}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    <span>Correct: {q.options[q.correctIndex]}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(q.id)}
                  aria-label={`Remove question ${index + 1}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-[#FEE2E2] hover:text-danger"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {isSubmitting ? 'Saving Quiz...' : 'Save Quiz'}
        </Button>
      </div>
    </form>
  );
}