import { BrowserRouter, Route, Routes } from 'react-router-dom';
import CourseCard from '@/components/courses/CourseCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { AuthProvider } from '@/context/AuthContext';
import useCourses from '@/hooks/useCourses';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';

function CourseCardPreview() {
  const { courses, deleteCourse } = useCourses();

  return (
    <DashboardLayout>
      <PageHeader
        title="CourseCard Component Preview"
        subtitle="Stage 5 Live Preview — Instructor Course Cards"
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            mode="instructor"
            onDelete={(item) => deleteCourse(item.id)}
          />
        ))}
      </div>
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
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="*" element={<CourseCardPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}