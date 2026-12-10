import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';
import BrowseCourses from '@/pages/student/BrowseCourses';
import StudentCourseDetails from '@/pages/student/StudentCourseDetails';
import StudentDashboard from '@/pages/student/StudentDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/courses" element={<BrowseCourses />} />
          <Route path="/student/courses/:courseId" element={<StudentCourseDetails />} />
          <Route path="*" element={<Navigate to="/student/courses" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}