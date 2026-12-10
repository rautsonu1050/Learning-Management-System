import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Star, Users } from 'lucide-react';
import { COLORS } from '@/utils/constants';
import { formatNumber } from '@/utils/formatDate';

function CustomPerformanceTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;

  return (
    <div className="rounded-[10px] border border-border bg-surface p-3 text-xs shadow-modal">
      <p className="mb-1.5 font-semibold text-heading">{item?.fullTitle}</p>
      <p className="text-text-primary">
        Enrollments: <span className="font-semibold text-primary">{item?.enrollments}</span>
      </p>
      <p className="text-text-primary">
        Completion Rate:{' '}
        <span className="font-semibold text-secondary">{item?.completionRate}%</span>
      </p>
    </div>
  );
}

export default function CoursePerformance({
  performanceData = [],
  popularCourses = [],
}) {
  return (
    <section
      aria-label="Course performance and popular courses"
      className="edu-card flex flex-col gap-6 p-5 sm:p-6"
    >
      <div>
        <h2 className="text-base font-semibold text-heading">Course Performance</h2>
        <p className="text-sm text-text-secondary">
          Enrollment volume vs. average completion rate across your courses
        </p>
      </div>

      {performanceData.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-[10px] border border-dashed border-border bg-background text-sm text-text-secondary">
          No course performance metrics available yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={performanceData}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: COLORS.textSecondary, fontSize: 11 }}
                axisLine={{ stroke: COLORS.border }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomPerformanceTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />

              <Bar
                dataKey="enrollments"
                name="Enrollments"
                fill={COLORS.primary}
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="completionRate"
                name="Completion %"
                fill={COLORS.secondary}
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Popular Courses Subsection */}
      {popularCourses.length > 0 && (
        <div className="border-t border-border pt-5">
          <h3 className="mb-3 text-sm font-semibold text-heading">Popular Courses</h3>
          <ul className="space-y-3">
            {popularCourses.map((course) => (
              <li
                key={course.id}
                className="rounded-[10px] border border-border bg-background/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-heading">{course.title}</p>
                  <div className="flex items-center gap-3 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Users size={13} className="text-primary" aria-hidden="true" />
                      <span>{formatNumber(course.enrolledCount)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star size={13} className="text-warning" aria-hidden="true" />
                      <span>{course.rating}</span>
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-3">
                  <div
                    role="progressbar"
                    aria-valuenow={course.completionRate}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${course.title} completion rate`}
                    className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300 motion-reduce:transition-none"
                      style={{ width: `${course.completionRate}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-xs font-semibold tabular-nums text-text-primary">
                    {course.completionRate}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}