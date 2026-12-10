import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';
import StudentDetails from '@/pages/instructor/StudentDetails';
import Students from '@/pages/instructor/Students';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/students" element={<Students />} />
          <Route path="/instructor/students/:studentId" element={<StudentDetails />} />
          <Route path="*" element={<Navigate to="/instructor/students" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}