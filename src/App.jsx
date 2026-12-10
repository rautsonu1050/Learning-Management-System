import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentDetails from '@/components/students/StudentDetails';
import { AuthProvider } from '@/context/AuthContext';
import { INITIAL_COURSES } from '@/data/courses';
import { INITIAL_STUDENTS } from '@/data/students';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

function StudentDetailsPreview() {
  const sampleStudent = INITIAL_STUDENTS[0];
  const enrolledCourses = INITIAL_COURSES.filter((c) =>
    sampleStudent.enrolledCourseIds.includes(c.id)
  );

  return (
    <DashboardLayout>
      <PageHeader
        title="StudentDetails Component Preview"
        subtitle="Stage 8 Live Preview — Detailed Student Profile & Course Breakdown"
      />
      <StudentDetails student={sampleStudent} enrolledCourses={enrolledCourses} />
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
          <Route path="*" element={<StudentDetailsPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}