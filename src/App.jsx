import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import CreateCourse from '@/pages/instructor/CreateCourse';
import InstructorDashboard from '@/pages/instructor/Dashboard';
import MyCourses from '@/pages/instructor/MyCourses';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/courses" element={<MyCourses />} />
          <Route path="/instructor/courses/create" element={<CreateCourse />} />
          <Route path="*" element={<CreateCourse />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}