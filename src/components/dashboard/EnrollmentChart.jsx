import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart2, Table2 } from 'lucide-react';
import { COLORS } from '@/utils/constants';

export default function EnrollmentChart({ trends = { '6m': [], '12m': [] } }) {
  const [range, setRange] = useState('6m');
  const [viewMode, setViewMode] = useState('chart');

  const data = trends[range] || [];

  return (
    <section
      aria-label="Student enrollment trends"
      className="edu-card flex flex-col gap-5 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-heading">Student Enrollment</h2>
          <p className="text-sm text-text-secondary">
            Monthly enrollments compared against course completions
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Timeframe switcher */}
          <div
            role="group"
            aria-label="Enrollment chart timeframe"
            className="inline-flex rounded-[10px] border border-border bg-background p-0.5"
          >
            {[
              { id: '6m', label: '6M' },
              { id: '12m', label: '12M' },
            ].map((option) => {
              const active = range === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRange(option.id)}
                  className={[
                    'rounded-[8px] px-3 py-1 text-xs font-semibold transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none',
                    active
                      ? 'bg-primary text-white'
                      : 'text-text-secondary hover:text-heading',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Accessible Chart / Table toggle */}
          <button
            type="button"
            onClick={() => setViewMode((prev) => (prev === 'chart' ? 'table' : 'chart'))}
            aria-label={viewMode === 'chart' ? 'Switch to data table view' : 'Switch to chart view'}
            className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-border bg-surface px-2.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-background hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {viewMode === 'chart' ? (
              <>
                <Table2 size={14} aria-hidden="true" />
                <span className="hidden sm:inline">Table</span>
              </>
            ) : (
              <>
                <BarChart2 size={14} aria-hidden="true" />
                <span className="hidden sm:inline">Chart</span>
              </>
            )}
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-[10px] border border-dashed border-border bg-background text-sm text-text-secondary">
          No enrollment trend data available yet.
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-[10px] border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-background text-xs uppercase text-text-secondary">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Month</th>
                <th className="px-4 py-2.5 font-semibold">Enrollments</th>
                <th className="px-4 py-2.5 font-semibold">Completions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-surface">
              {data.map((row) => (
                <tr key={row.month}>
                  <td className="px-4 py-2.5 font-medium text-heading">{row.month}</td>
                  <td className="px-4 py-2.5 tabular-nums text-text-primary">
                    {row.enrollments}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-text-primary">
                    {row.completions}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="enrollmentFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="completionFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.14} />
                  <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0.01} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                axisLine={{ stroke: COLORS.border }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: COLORS.surface,
                  borderColor: COLORS.border,
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />

              <Area
                type="monotone"
                dataKey="enrollments"
                name="Enrollments"
                stroke={COLORS.primary}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#enrollmentFill)"
              />
              <Area
                type="monotone"
                dataKey="completions"
                name="Completions"
                stroke={COLORS.secondary}
                strokeWidth={2}
                strokeDasharray="5 5"
                fillOpacity={1}
                fill="url(#completionFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}