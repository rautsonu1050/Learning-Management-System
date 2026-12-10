import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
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

function StatusPill({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.info;
  return (
    <span
      style={{
        color: style.text,
        backgroundColor: style.bg,
        borderColor: style.border,
      }}
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
    >
      {style.label}
    </span>
  );
}

export default function StudentTable({ students = [] }) {
  if (students.length === 0) {
    return (
      <div className="edu-card flex flex-col items-center justify-center gap-2 p-10 text-center">
        <p className="text-base font-semibold text-heading">No students found</p>
        <p className="text-sm text-text-secondary">
          Adjust your search query or status filter to view enrolled students.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile Stacked View */}
      <ul className="space-y-3 md:hidden">
        {students.map((student) => (
          <li key={student.id} className="edu-card space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-bold text-primary">
                  {getInitials(student.name)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-heading">{student.name}</p>
                  <p className="text-xs text-text-secondary">{student.email}</p>
                </div>
              </div>
              <StatusPill status={student.status} />
            </div>

            <div className="flex items-center justify-between text-xs text-text-secondary">
              <span>{student.enrolledCourseIds?.length || 0} courses</span>
              <span>Quiz avg: {student.avgQuizScore}%</span>
              <span>{student.progress}% complete</span>
            </div>

            <div className="flex justify-end border-t border-border pt-2.5">
              <Link
                to={`/instructor/students/${student.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <Eye size={14} aria-hidden="true" />
                <span>View Profile</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet & Desktop Table */}
      <div className="edu-card hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-text-secondary">
            <tr>
              <th className="px-4 py-3.5 font-semibold">Student</th>
              <th className="px-4 py-3.5 font-semibold">Courses</th>
              <th className="px-4 py-3.5 font-semibold">Progress</th>
              <th className="px-4 py-3.5 font-semibold">Avg Quiz</th>
              <th className="px-4 py-3.5 font-semibold">Last Active</th>
              <th className="px-4 py-3.5 font-semibold">Status</th>
              <th className="px-4 py-3.5 text-right font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface">
            {students.map((student) => (
              <tr
                key={student.id}
                className="transition-colors duration-150 hover:bg-background/60"
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-bold text-primary">
                      {getInitials(student.name)}
                    </span>
                    <div>
                      <Link
                        to={`/instructor/students/${student.id}`}
                        className="font-semibold text-heading hover:text-primary"
                      >
                        {student.name}
                      </Link>
                      <p className="text-xs text-text-secondary">{student.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 tabular-nums text-text-primary">
                  {student.enrolledCourseIds?.length || 0}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div
                      role="progressbar"
                      aria-valuenow={student.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${student.name} progress`}
                      className="h-2 w-24 overflow-hidden rounded-full bg-[#E2E8F0]"
                    >
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${student.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-heading">
                      {student.progress}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-semibold tabular-nums text-heading">
                  {student.avgQuizScore}%
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-text-secondary">
                  {formatRelativeTime(student.lastActiveAt)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <StatusPill status={student.status} />
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    to={`/instructor/students/${student.id}`}
                    aria-label={`View details for ${student.name}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-text-primary transition-colors hover:bg-background hover:text-primary"
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>View</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}