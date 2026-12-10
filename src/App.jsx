import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { BookOpen, GraduationCap, Plus, Star, Users } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CoursePerformance from '@/components/dashboard/CoursePerformance';
import EnrollmentChart from '@/components/dashboard/EnrollmentChart';
import QuickActions from '@/components/dashboard/QuickActions';
import RecentEnrollments from '@/components/dashboard/RecentEnrollments';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import { analyticsService } from '@/services/analyticsService';
import { formatNumber } from '@/utils/formatDate';

function Stage4LivePreview() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    analyticsService.getInstructorDashboardData().then((result) => {
      setData(result);
      setIsLoading(false);
    });
  }, []);

  if (isLoading || !data) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[320px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading dashboard preview..." />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title="Welcome back, Dr. Sarah Jenkins"
        subtitle="Stage 4 Live Preview — Complete Instructor Dashboard Widgets"
        actions={
          <Button variant="primary" leftIcon={<Plus size={16} />}>
            Create Course
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Courses"
          value={formatNumber(data.stats.totalCourses)}
          trend={data.stats.growth.coursesDelta}
          subtitle={`${data.stats.publishedCourses} published`}
          icon={BookOpen}
          tone="primary"
        />
        <StatsCard
          title="Total Students"
          value={formatNumber(data.stats.totalStudents)}
          trend={data.stats.growth.studentsDelta}
          subtitle="vs last month"
          icon={Users}
          tone="info"
        />
        <StatsCard
          title="Total Enrollments"
          value={formatNumber(data.stats.totalEnrollments)}
          trend={data.stats.growth.enrollmentsDelta}
          subtitle="across all courses"
          icon={GraduationCap}
          tone="secondary"
        />
        <StatsCard
          title="Average Rating"
          value={`${data.stats.averageRating} / 5.0`}
          trend={data.stats.growth.ratingDelta}
          icon={Star}
          tone="warning"
        />
      </section>

      <QuickActions />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <EnrollmentChart trends={data.enrollmentTrends} />
        <CoursePerformance
          performanceData={data.coursePerformance}
          popularCourses={data.popularCourses}
        />
      </div>

      <RecentEnrollments enrollments={data.recentEnrollments} />
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Stage4LivePreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}