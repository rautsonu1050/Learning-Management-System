import { useEffect, useMemo, useState } from 'react';
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { DollarSign, GraduationCap, Star, TrendingUp } from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CoursePerformance from '@/components/dashboard/CoursePerformance';
import EnrollmentChart from '@/components/dashboard/EnrollmentChart';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { analyticsService } from '@/services/analyticsService';
import { courseService } from '@/services/courseService';
import { COLORS } from '@/utils/constants';
import { formatCurrency, formatNumber } from '@/utils/formatDate';

const CATEGORY_COLORS = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.info,
  COLORS.success,
  COLORS.warning,
];

export default function Analytics() {
  const [dashboardData, setDashboardData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      analyticsService.getInstructorDashboardData(),
      courseService.getCourses(),
    ]).then(([analytics, courseList]) => {
      if (active) {
        setDashboardData(analytics);
        setCourses(courseList);
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const derivedMetrics = useMemo(() => {
    const estimatedRevenue = courses.reduce(
      (sum, c) => sum + Number(c.price || 0) * Number(c.enrolledCount || 0),
      0
    );

    const avgCompletion =
      courses.length > 0
        ? Math.round(
            courses.reduce((sum, c) => sum + Number(c.completionRate || 0), 0) /
              courses.length
          )
        : 0;

    const categoryTotals = {};
    courses.forEach((course) => {
      const cat = course.category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(course.enrolledCount || 0);
    });

    const categoryData = Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value,
    }));

    return { estimatedRevenue, avgCompletion, categoryData };
  }, [courses]);

  return (
    <DashboardLayout>
      <PageHeader
        title="Course Analytics"
        subtitle="Track student acquisition, completion velocity, and category performance."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Analytics' },
        ]}
      />

      {isLoading || !dashboardData ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading analytics..." />
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard
              title="Estimated Revenue"
              value={formatCurrency(derivedMetrics.estimatedRevenue)}
              trend="+16.4%"
              subtitle="lifetime gross"
              icon={DollarSign}
              tone="success"
            />
            <StatsCard
              title="Avg Completion Rate"
              value={`${derivedMetrics.avgCompletion}%`}
              trend="+4.1%"
              subtitle="across active courses"
              icon={TrendingUp}
              tone="primary"
            />
            <StatsCard
              title="Total Enrollments"
              value={formatNumber(dashboardData.stats.totalEnrollments)}
              trend={dashboardData.stats.growth.enrollmentsDelta}
              icon={GraduationCap}
              tone="secondary"
            />
            <StatsCard
              title="Average Rating"
              value={`${dashboardData.stats.averageRating} / 5.0`}
              trend={dashboardData.stats.growth.ratingDelta}
              icon={Star}
              tone="warning"
            />
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <EnrollmentChart trends={dashboardData.enrollmentTrends} />
            </div>

            <section className="edu-card flex flex-col justify-between p-6">
              <div>
                <h2 className="text-base font-semibold text-heading">
                  Enrollments by Category
                </h2>
                <p className="text-sm text-text-secondary">
                  Distribution across subject areas
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={derivedMetrics.categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {derivedMetrics.categoryData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.surface,
                        borderColor: COLORS.border,
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <CoursePerformance
            performanceData={dashboardData.coursePerformance}
            popularCourses={dashboardData.popularCourses}
          />
        </>
      )}
    </DashboardLayout>
  );
}