import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STATUS_STYLES } from '@/utils/constants';
import { formatShortDate } from '@/utils/formatDate';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'ST';
}

function StatusBadge({ status }) {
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

export default function RecentEnrollments({ enrollments = [] }) {
  return (
    <section
      aria-label="Recent student enrollments"
      className="edu-card flex flex-col gap-4 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-heading">Recent Enrollments</h2>
          <p className="text-sm text-text-secondary">
            Latest student sign-ups and learning progress
          </p>
        </div>

        <Link
          to="/instructor/students"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors duration-150 hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-1"
        >
          <span>View all</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {enrollments.length === 0 ? (
        <div className="flex h-44 items-center justify-center rounded-[10px] border border-dashed border-border bg-background text-sm text-text-secondary">
          No recent enrollments found.
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards */}
          <ul className="space-y-3 md:hidden">
            {enrollments.map((item) => (
              <li
                key={item.id}
                className="rounded-[10px] border border-border bg-background/60 p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-bold text-primary">
                      {getInitials(item.studentName)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-heading">
                        {item.studentName}
                      </p>
                      <p className="text-xs text-text-secondary">{item.studentEmail}</p>
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <p className="text-xs font-medium text-text-primary">{item.courseTitle}</p>

                <div className="flex items-center justify-between gap-3 text-xs text-text-secondary">
                  <div className="flex flex-1 items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <span className="font-semibold tabular-nums text-heading">
                      {item.progress}%
                    </span>
                  </div>
                  <span>{formatShortDate(item.enrolledAt)}</span>
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet / Desktop Table */}
          <div className="hidden overflow-x-auto rounded-[10px] border border-border md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-background text-xs uppercase tracking-wide text-text-secondary">
                <tr>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Course</th>
                  <th className="px-4 py-3 font-semibold">Enrolled</th>
                  <th className="px-4 py-3 font-semibold">Progress</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {enrollments.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors duration-150 hover:bg-background/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-bold text-primary">
                          {getInitials(item.studentName)}
                        </span>
                        <div>
                          <p className="font-semibold text-heading">{item.studentName}</p>
                          <p className="text-xs text-text-secondary">{item.studentEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-text-primary">
                      {item.courseTitle}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-text-secondary">
                      {formatShortDate(item.enrolledAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          role="progressbar"
                          aria-valuenow={item.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${item.studentName} progress`}
                          className="h-2 w-24 overflow-hidden rounded-full bg-[#E2E8F0]"
                        >
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold tabular-nums text-heading">
                          {item.progress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}