import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, BookOpen, GraduationCap, Plus, RefreshCw, Star, Users } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CoursePerformance from '@/components/dashboard/CoursePerformance';
import EnrollmentChart from '@/components/dashboard/EnrollmentChart';
import QuickActions from '@/components/dashboard/QuickActions';
import RecentEnrollments from '@/components/dashboard/RecentEnrollments';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import useAuth from '@/hooks/useAuth';
import { analyticsService } from '@/services/analyticsService';
import { formatNumber } from '@/utils/formatDate';

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await analyticsService.getInstructorDashboardData();
      setDashboardData(data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard analytics.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <DashboardLayout>
      <PageHeader
        title={`Welcome back, ${user?.name || 'Instructor'}`}
        subtitle="Track course performance, recent student enrollments, and platform growth."
        actions={
          <Link to="/instructor/courses/create">
            <Button variant="primary" leftIcon={<Plus size={16} />}>
              Create Course
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <div className="flex min-h-[340px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading instructor analytics..." />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="edu-card flex flex-col items-center justify-center gap-4 p-8 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-danger">
            <AlertCircle size={24} aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-heading">Failed to load dashboard</h2>
            <p className="text-sm text-text-secondary">{error}</p>
          </div>
          <Button
            variant="outline"
            leftIcon={<RefreshCw size={16} />}
            onClick={loadDashboard}
          >
            Try again
          </Button>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <section
            aria-label="Instructor key metrics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatsCard
              title="Total Courses"
              value={formatNumber(dashboardData.stats.totalCourses)}
              trend={dashboardData.stats.growth.coursesDelta}
              subtitle={`${dashboardData.stats.publishedCourses} published`}
              icon={BookOpen}
              tone="primary"
            />
            <StatsCard
              title="Total Students"
              value={formatNumber(dashboardData.stats.totalStudents)}
              trend={dashboardData.stats.growth.studentsDelta}
              subtitle="vs last month"
              icon={Users}
              tone="info"
            />
            <StatsCard
              title="Total Enrollments"
              value={formatNumber(dashboardData.stats.totalEnrollments)}
              trend={dashboardData.stats.growth.enrollmentsDelta}
              subtitle="across all courses"
              icon={GraduationCap}
              tone="secondary"
            />
            <StatsCard
              title="Average Course Rating"
              value={`${dashboardData.stats.averageRating} / 5.0`}
              trend={dashboardData.stats.growth.ratingDelta}
              icon={Star}
              tone="warning"
            />
          </section>

          {/* Quick Actions */}
          <QuickActions />

          {/* Charts & Popular Courses */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <EnrollmentChart trends={dashboardData.enrollmentTrends} />
            <CoursePerformance
              performanceData={dashboardData.coursePerformance}
              popularCourses={dashboardData.popularCourses}
            />
          </div>

          {/* Recent Enrollments */}
          <RecentEnrollments enrollments={dashboardData.recentEnrollments} />
        </>
      )}
    </DashboardLayout>
  );
}