import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, CreditCard, DollarSign } from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { COLORS, STATUS_STYLES } from '@/utils/constants';
import { formatCurrency, formatShortDate } from '@/utils/formatDate';

const MONTHLY_REVENUE = [
  { month: 'Jul', revenue: 4120 },
  { month: 'Aug', revenue: 5340 },
  { month: 'Sep', revenue: 6180 },
  { month: 'Oct', revenue: 7290 },
  { month: 'Nov', revenue: 8420 },
  { month: 'Dec', revenue: 9150 },
];

const DEMO_TRANSACTIONS = [
  {
    id: 'PAY-2041',
    studentName: 'Maya Lin',
    courseTitle: 'React 19 & Modern Frontend Architecture',
    date: '2026-12-09T14:20:00Z',
    amount: 79,
    status: 'completed',
  },
  {
    id: 'PAY-2040',
    studentName: 'Ethan Brooks',
    courseTitle: 'Design Systems with Tailwind CSS v4',
    date: '2026-12-08T11:05:00Z',
    amount: 59,
    status: 'completed',
  },
  {
    id: 'PAY-2039',
    studentName: 'Nora Al-Mansoor',
    courseTitle: 'Applied Data Analytics & Visualization',
    date: '2026-12-07T09:40:00Z',
    amount: 69,
    status: 'completed',
  },
  {
    id: 'PAY-2038',
    studentName: 'Sofia Morales',
    courseTitle: 'Node.js, Express & MongoDB Backend APIs',
    date: '2026-12-05T13:50:00Z',
    amount: 89,
    status: 'pending',
  },
];

export default function Payments() {
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredTransactions = useMemo(
    () =>
      DEMO_TRANSACTIONS.filter(
        (tx) => statusFilter === 'all' || tx.status === statusFilter
      ),
    [statusFilter]
  );

  const totalEarnings = MONTHLY_REVENUE.reduce((sum, item) => sum + item.revenue, 0);
  const pendingAmount = DEMO_TRANSACTIONS.filter((t) => t.status === 'pending').reduce(
    (sum, t) => sum + t.amount,
    0
  );

  return (
    <DashboardLayout>
      <PageHeader
        title="Payments & Earnings"
        subtitle="Track monthly course revenue and student payment settlements (demo ledger)."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Payments' },
        ]}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          title="6-Month Revenue"
          value={formatCurrency(totalEarnings)}
          trend="+14.8%"
          subtitle="gross earnings"
          icon={DollarSign}
          tone="success"
        />
        <StatsCard
          title="Available for Payout"
          value={formatCurrency(8420)}
          subtitle="Next scheduled payout: Dec 15"
          icon={CreditCard}
          tone="primary"
        />
        <StatsCard
          title="Pending Clearance"
          value={formatCurrency(pendingAmount)}
          subtitle="Processing enrollments"
          icon={Clock}
          tone="warning"
        />
      </section>

      <section className="edu-card space-y-4 p-6">
        <div>
          <h2 className="text-base font-semibold text-heading">Monthly Revenue</h2>
          <p className="text-sm text-text-secondary">Earnings growth over the last 6 months</p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY_REVENUE} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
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
                formatter={(value) => [formatCurrency(value), 'Revenue']}
                contentStyle={{
                  backgroundColor: COLORS.surface,
                  borderColor: COLORS.border,
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="revenue"
                name="Revenue"
                fill={COLORS.primary}
                radius={[6, 6, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="edu-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-heading">Recent Transactions</h2>

          <select
            aria-label="Filter transactions by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-[10px] border border-border bg-surface px-3 text-xs text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Paid</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-[10px] border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-background text-xs uppercase text-text-secondary">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-surface">
              {filteredTransactions.map((tx) => {
                const style =
                  tx.status === 'completed' ? STATUS_STYLES.completed : STATUS_STYLES.pending;
                return (
                  <tr key={tx.id}>
                    <td className="px-4 py-3 font-mono text-xs text-text-secondary">{tx.id}</td>
                    <td className="px-4 py-3 font-medium text-heading">{tx.studentName}</td>
                    <td className="px-4 py-3 text-text-primary">{tx.courseTitle}</td>
                    <td className="px-4 py-3 text-xs text-text-secondary">
                      {formatShortDate(tx.date)}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-heading">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        style={{
                          color: style.text,
                          backgroundColor: style.bg,
                          borderColor: style.border,
                        }}
                        className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                      >
                        {tx.status === 'completed' ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}