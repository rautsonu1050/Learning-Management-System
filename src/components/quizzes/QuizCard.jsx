import { Link } from 'react-router-dom';
import { ClipboardCheck, Clock, HelpCircle, Pencil, Target, Trash2 } from 'lucide-react';
import Button from '@/components/common/Button';

export default function QuizCard({
  quiz,
  courseTitle = 'Course Assessment',
  mode = 'instructor',
  onDelete,
}) {
  const questionCount = quiz.questions?.length || 0;

  return (
    <article className="edu-card flex h-full flex-col justify-between gap-4 p-5 transition-colors duration-150 hover:border-[#CBD5E1]">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5F3FF] text-secondary">
            <ClipboardCheck size={20} aria-hidden="true" />
          </div>
          <span className="rounded-full bg-background px-2.5 py-0.5 text-xs font-medium text-text-secondary">
            {courseTitle}
          </span>
        </div>

        <div>
          <h3 className="text-base font-semibold text-heading">{quiz.title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1">
            <HelpCircle size={13} className="text-primary" aria-hidden="true" />
            <span>{questionCount} questions</span>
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

      <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
        {mode === 'instructor' ? (
          <>
            <div className="flex items-center gap-2">
              <Link to={`/instructor/courses/${quiz.courseId}`}>
                <Button size="sm" variant="outline">
                  View Course
                </Button>
              </Link>
              <Link to={`/instructor/quizzes/${quiz.id}/edit`}>
                <Button size="sm" variant="secondary" leftIcon={<Pencil size={13} />}>
                  Edit
                </Button>
              </Link>
            </div>
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(quiz)}
                aria-label={`Delete quiz ${quiz.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-[#FEE2E2] hover:text-danger"
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            )}
          </>
        ) : (
          <Link to={`/student/quizzes/${quiz.id}`} className="w-full">
            <Button size="sm" variant="primary" fullWidth>
              Start Quiz
            </Button>
          </Link>
        )}
      </div>
    </article>
  );
}