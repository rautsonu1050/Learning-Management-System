import { Link } from 'react-router-dom';
import { Edit3, Eye, Layers, Star, Trash2 } from 'lucide-react';
import { STATUS_STYLES } from '@/utils/constants';
import { formatCurrency, formatNumber, formatShortDate } from '@/utils/formatDate';

function countLessons(modules = []) {
  return modules.reduce((total, mod) => total + (mod.lessons?.length || 0), 0);
}

function CourseStatusBadge({ status }) {
  const isPublished = status === 'published';
  const style = isPublished ? STATUS_STYLES.approved : STATUS_STYLES.pending;
  return (
    <span
      style={{
        color: style.text,
        backgroundColor: style.bg,
        borderColor: style.border,
      }}
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
    >
      {isPublished ? 'Published' : 'Draft'}
    </span>
  );
}

export default function CourseTable({ courses = [], onDelete }) {
  if (courses.length === 0) {
    return (
      <div className="edu-card flex flex-col items-center justify-center gap-2 p-10 text-center">
        <p className="text-base font-semibold text-heading">No courses found</p>
        <p className="text-sm text-text-secondary">
          Try adjusting your search or filter criteria, or create a new course.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile Stacked List */}
      <ul className="space-y-3 md:hidden">
        {courses.map((course) => (
          <li key={course.id} className="edu-card space-y-3 p-4">
            <div className="flex items-start gap-3">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="h-14 w-20 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-heading">
                  {course.title}
                </p>
                <p className="text-xs text-text-secondary">
                  {course.category} &middot; {course.level}
                </p>
                <div className="mt-1.5">
                  <CourseStatusBadge status={course.status} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-text-secondary">
              <span>{countLessons(course.modules)} lessons</span>
              <span>{formatNumber(course.enrolledCount)} students</span>
              <span className="font-semibold text-heading">
                {course.price > 0 ? formatCurrency(course.price) : 'Free'}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Link
                to={`/instructor/courses/${course.id}`}
                aria-label={`View ${course.title}`}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-text-primary hover:bg-background"
              >
                <Eye size={14} aria-hidden="true" />
                <span>View</span>
              </Link>
              <Link
                to={`/instructor/courses/${course.id}/edit`}
                aria-label={`Edit ${course.title}`}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-text-primary hover:bg-background"
              >
                <Edit3 size={14} aria-hidden="true" />
                <span>Edit</span>
              </Link>
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(course)}
                  aria-label={`Delete ${course.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-danger hover:bg-[#FEF2F2]"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet & Desktop Table */}
      <div className="edu-card hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-text-secondary">
            <tr>
              <th className="px-4 py-3.5 font-semibold">Course</th>
              <th className="px-4 py-3.5 font-semibold">Lessons</th>
              <th className="px-4 py-3.5 font-semibold">Students</th>
              <th className="px-4 py-3.5 font-semibold">Rating</th>
              <th className="px-4 py-3.5 font-semibold">Price</th>
              <th className="px-4 py-3.5 font-semibold">Status</th>
              <th className="px-4 py-3.5 font-semibold">Updated</th>
              <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface">
            {courses.map((course) => (
              <tr
                key={course.id}
                className="transition-colors duration-150 hover:bg-background/60"
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-11 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/instructor/courses/${course.id}`}
                        className="line-clamp-1 font-semibold text-heading hover:text-primary"
                      >
                        {course.title}
                      </Link>
                      <p className="text-xs text-text-secondary">
                        {course.category} &middot; {course.level}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 tabular-nums text-text-primary">
                  {countLessons(course.modules)}
                </td>
                <td className="px-4 py-3.5 tabular-nums text-text-primary">
                  {formatNumber(course.enrolledCount)}
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-1 font-medium text-heading">
                    <Star size={14} className="text-warning" aria-hidden="true" />
                    <span>{course.rating > 0 ? course.rating : 'New'}</span>
                  </span>
                </td>
                <td className="px-4 py-3.5 font-semibold tabular-nums text-heading">
                  {course.price > 0 ? formatCurrency(course.price) : 'Free'}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <CourseStatusBadge status={course.status} />
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-text-secondary">
                  {formatShortDate(course.updatedAt)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <Link
                      to={`/instructor/courses/${course.id}`}
                      aria-label={`View ${course.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-background hover:text-heading"
                    >
                      <Eye size={15} aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/instructor/courses/${course.id}/edit`}
                      aria-label={`Edit ${course.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-background hover:text-primary"
                    >
                      <Edit3 size={15} aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/instructor/courses/${course.id}/lessons`}
                      aria-label={`Manage lessons for ${course.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-background hover:text-secondary"
                    >
                      <Layers size={15} aria-hidden="true" />
                    </Link>
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(course)}
                        aria-label={`Delete ${course.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-[#FEE2E2] hover:text-danger"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}