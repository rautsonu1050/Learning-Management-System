import { Link } from 'react-router-dom';
import { Award, BookOpen, Eye } from 'lucide-react';
import Button from '@/components/common/Button';
import { STATUS_STYLES } from '@/utils/constants';
import { formatRelativeTime } from '@/utils/formatDate';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'ST'
  );
}

export default function StudentCard({ student }) {
  const statusStyle = STATUS_STYLES[student.status] || STATUS_STYLES.info;

  return (
    <article className="edu-card flex h-full flex-col justify-between gap-4 p-5 transition-colors duration-150 hover:border-[#CBD5E1]">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-sm font-bold text-primary">
              {getInitials(student.name)}
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-heading">
                {student.name}
              </h3>
              <p className="truncate text-xs text-text-secondary">{student.email}</p>
            </div>
          </div>

          <span
            style={{
              color: statusStyle.text,
              backgroundColor: statusStyle.bg,
              borderColor: statusStyle.border,
            }}
            className="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
          >
            {statusStyle.label}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-secondary">Course Progress</span>
            <span className="font-semibold tabular-nums text-heading">
              {student.progress}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={student.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${student.name} overall progress`}
            className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${student.progress}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2.5 rounded-[10px] bg-background p-3 text-xs">
          <div className="flex items-center gap-2">
            <BookOpen size={14} className="text-primary shrink-0" aria-hidden="true" />
            <div>
              <p className="text-text-secondary">Enrolled</p>
              <p className="font-semibold text-heading">
                {student.enrolledCourseIds?.length || 0} courses
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Award size={14} className="text-secondary shrink-0" aria-hidden="true" />
            <div>
              <p className="text-text-secondary">Avg Quiz</p>
              <p className="font-semibold text-heading tabular-nums">
                {student.avgQuizScore}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3.5 text-xs">
        <span className="text-text-muted">
          Active {formatRelativeTime(student.lastActiveAt)}
        </span>
        <Link to={`/instructor/students/${student.id}`}>
          <Button size="sm" variant="outline" leftIcon={<Eye size={14} />}>
            Details
          </Button>
        </Link>
      </div>
    </article>
  );
}