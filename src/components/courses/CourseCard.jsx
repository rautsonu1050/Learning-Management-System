import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  Edit3,
  Layers,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import Button from '@/components/common/Button';
import { STATUS_STYLES } from '@/utils/constants';
import { formatCurrency, formatNumber } from '@/utils/formatDate';

function countLessons(modules = []) {
  return modules.reduce((total, mod) => total + (mod.lessons?.length || 0), 0);
}

export default function CourseCard({
  course,
  mode = 'instructor',
  isEnrolled = false,
  studentProgress = 0,
  onDelete,
  onEnroll,
}) {
  const totalLessons = countLessons(course.modules);
  const statusStyle =
    course.status === 'published' ? STATUS_STYLES.approved : STATUS_STYLES.pending;
  const statusLabel = course.status === 'published' ? 'Published' : 'Draft';

  return (
    <article className="edu-card flex h-full flex-col overflow-hidden transition-colors duration-150 hover:border-[#CBD5E1]">
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-sidebar">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="h-full w-full object-cover"
        />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-[#0F172A]/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
            {course.category}
          </span>
        </div>

        {mode === 'instructor' && (
          <span
            style={{
              color: statusStyle.text,
              backgroundColor: statusStyle.bg,
              borderColor: statusStyle.border,
            }}
            className="absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
          >
            {statusLabel}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-text-secondary">
          <span className="font-medium text-primary">{course.level}</span>
          <span className="font-bold text-heading">
            {course.price > 0 ? formatCurrency(course.price) : 'Free'}
          </span>
        </div>

        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-heading">
          {course.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-text-secondary">
          {course.description}
        </p>

        {/* Metadata row */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1">
            <BookOpen size={13} className="text-text-muted" aria-hidden="true" />
            <span>{totalLessons} lessons</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={13} className="text-text-muted" aria-hidden="true" />
            <span>{course.duration}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Users size={13} className="text-text-muted" aria-hidden="true" />
            <span>{formatNumber(course.enrolledCount)}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Star size={13} className="text-warning" aria-hidden="true" />
            <span className="font-semibold text-heading">
              {course.rating > 0 ? course.rating : 'New'}
            </span>
          </span>
        </div>

        {/* Student progress bar when enrolled */}
        {mode === 'student' && isEnrolled && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-secondary">Progress</span>
              <span className="font-semibold tabular-nums text-heading">
                {studentProgress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={studentProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${course.title} progress`}
              className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${studentProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-auto border-t border-border pt-4 mt-5">
          {mode === 'instructor' ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link to={`/instructor/courses/${course.id}`}>
                  <Button size="sm" variant="outline">
                    View
                  </Button>
                </Link>
                <Link to={`/instructor/courses/${course.id}/edit`}>
                  <Button size="sm" variant="ghost" leftIcon={<Edit3 size={14} />}>
                    Edit
                  </Button>
                </Link>
                <Link to={`/instructor/courses/${course.id}/lessons`}>
                  <Button size="sm" variant="ghost" leftIcon={<Layers size={14} />}>
                    Lessons
                  </Button>
                </Link>
              </div>

              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(course)}
                  aria-label={`Delete ${course.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors duration-150 hover:bg-[#FEE2E2] hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to={`/student/courses/${course.id}`} className="flex-1">
                <Button size="sm" variant="outline" fullWidth>
                  Details
                </Button>
              </Link>
              {isEnrolled ? (
                <Link to={`/student/courses/${course.id}/learn`} className="flex-1">
                  <Button size="sm" variant="primary" fullWidth>
                    Continue
                  </Button>
                </Link>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  className="flex-1"
                  onClick={() => onEnroll?.(course)}
                >
                  Enroll Now
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}